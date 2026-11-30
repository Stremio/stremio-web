// Copyright (C) 2017-2024 Smart code 203358507

import React, { CSSProperties, ReactNode, memo, useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import classNames from 'classnames';
import styles from './SortableItem.less';

type Props = {
    id: string;
    className?: string;
    children: ReactNode;
    style?: CSSProperties;
};

const SortableItem = ({ id, className, children, style }: Props) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id });

    const itemStyle = useMemo(() => ({
        ...style,
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 99 : undefined,
    }), [style, transform, transition, isDragging]);

    return (
        <div
            ref={setNodeRef}
            style={itemStyle}
            className={classNames(styles['sortable-item'], { [styles['dragging']]: isDragging }, className)}
            {...attributes}
            {...listeners}
        >
            {children}
        </div>
    );
};

export default memo(SortableItem);
