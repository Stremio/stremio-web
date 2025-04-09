// Copyright (C) 2017-2024 Smart code 203358507

import React, { ReactNode, memo, useCallback } from 'react';
import { DndContext, DragEndEvent, PointerSensor, SensorDescriptor, rectIntersection, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, SortingStrategy, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import classNames from 'classnames';
import styles from './SortableArea.less';


type SortableItem = {
    id: string;
    format: string;
    enabled: boolean;
    priority: number;
};

type Props = {
    className?: string;
    items: SortableItem[];
    handler: (items: SortableItem[]) => void;
    strategy?: SortingStrategy;
    children: ReactNode;
};

const SortableArea = memo(({
    className,
    items,
    handler,
    strategy = horizontalListSortingStrategy,
    children
}: Props) => {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        })
    );

    const onDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = items.findIndex((item) => item.format === active.id);
            const newIndex = items.findIndex((item) => item.format === over.id);

            const newItems = arrayMove(items, oldIndex, newIndex)
                .map((item, index) => ({
                    ...item,
                    priority: index + 1
                }));

            handler(newItems);
        }
    }, [items, handler]);

    return (
        <DndContext
            collisionDetection={rectIntersection}
            onDragEnd={onDragEnd}
            sensors={sensors}
        >
            <SortableContext
                items={items}
                strategy={strategy}
            >
                <div className={classNames(styles['sortable-area'], className)}>
                    {children}
                </div>
            </SortableContext>
        </DndContext>
    );
});

export default SortableArea; 