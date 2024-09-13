// Copyright (C) 2017-2024 Smart code 203358507

import React, { memo, useEffect, useState } from 'react';
import { DndContext, DragEndEvent, closestCenter, rectIntersection } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Item from './Item';
import classNames from 'classnames';
import styles from './SortableList.less';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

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
    className?: string,
};

const SortableList = memo(({ items, onPositionChanged, onActiveChanged, className }: Props) => {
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
            collisionDetection={rectIntersection}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
        >
            <SortableContext
                items={currentItems}
                strategy={verticalListSortingStrategy}
            >
                <div className={classNames(styles['sortable-list'], className)}>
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
