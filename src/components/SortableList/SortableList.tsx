// Copyright (C) 2017-2024 Smart code 203358507

import React, { memo, useEffect, useState } from 'react';
import { DndContext, DragEndEvent, rectIntersection } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToFirstScrollableAncestor, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import Item from './Item';
import classNames from 'classnames';
import styles from './SortableList.less';

type Item = {
    id: string,
    icon: string,
    label: string,
    position: number,
    active: boolean,
};

type Props = {
    className?: string,
    items: Item[],
    onPositionChanged: (id: string, index: number) => void,
    onActiveChanged: (id: string, state: boolean) => void,
    onLabelChanged: (id: string, name: string | null) => void,
};

const SortableList = memo(({ className, items, onPositionChanged, onActiveChanged, onLabelChanged }: Props) => {
    const [currentItems, setCurrentItems] = useState(items);

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = currentItems.findIndex((item) => item.id === active.id);
            const newIndex = currentItems.findIndex((item) => item.id === over.id);
            if (oldIndex < 0 || newIndex < 0) return;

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
            modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
        >
            <SortableContext
                items={currentItems}
                strategy={verticalListSortingStrategy}
            >
                <div className={classNames(styles['sortable-list'], className)}>
                    {
                        currentItems.map((item) => (
                            <Item
                                key={item.id}
                                {...item}
                                onActiveChanged={onActiveChanged}
                                onLabelChanged={onLabelChanged}
                            />
                        ))
                    }
                </div>
            </SortableContext>
        </DndContext>
    );
});

export default SortableList;
