// Copyright (C) 2017-2024 Smart code 203358507

import React, { memo, useEffect, useState } from 'react';
import Item from './Item';
import styles from './SortableList.less';
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';

type Item = {
    id: string,
    icon: string,
    label: string,
    position: number,
    active: boolean,
};

type Props = {
    items: Item[],
    onPositionChanged: (id: string, index: number) => void,
    onActiveChanged: (id: string, state: boolean) => void,
};

const SortableList = memo(({ items, onPositionChanged, onActiveChanged }: Props) => {
    const [currentItems, setCurrentItems] = useState(items);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            const oldIndex = currentItems.findIndex(item => item.id === active.id);
            const newIndex = currentItems.findIndex(item => item.id === over?.id);

            const newArray = arrayMove(currentItems, oldIndex, newIndex);
            setCurrentItems(newArray);

            onPositionChanged(active.id.toString(), newIndex);
        }
    };

    useEffect(() => setCurrentItems(items), [items]);

    return (
        <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <SortableContext
                items={currentItems}
                strategy={verticalListSortingStrategy}
            >
                <div className={styles['sortable-list']}>
                    {
                        currentItems.map((item, i) => (
                            <Item
                                key={item.id}
                                {...item}
                                onActiveChanged={onActiveChanged}
                            />
                        ))
                    }
                </div>
            </SortableContext>
        </DndContext>
    );
});

export default SortableList;
