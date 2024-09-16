// Copyright (C) 2017-2024 Smart code 203358507

import React, { useMemo } from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Image from 'stremio/common/Image';
import Checkbox from 'stremio/common/Checkbox';
import styles from './Item.less';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type Props = {
    id: string,
    icon: string,
    label: string,
    active: boolean,
    onActiveChanged: (id: string, visibility: boolean) => void,
};

const Item = ({ id, icon, label, active, onActiveChanged }: Props) => {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style = useMemo(() => ({
        transform: CSS.Transform.toString(transform),
        transition: transition,
        zIndex: isDragging ? 99 : undefined,
    }), [transform, transition, isDragging]);

    const onToggle = () => {
        onActiveChanged && onActiveChanged(id, !active);
    };

    return (
        <div
            ref={setNodeRef}
            className={classNames(styles['item'], { [styles['dragging']]: isDragging })}
            style={style}
        >
            <div {...listeners} {...attributes} ref={setActivatorNodeRef}>
                <Icon className={styles['handle']} name={'drag-handle'} />
            </div>
            <div className={styles['info']}>
                {
                    icon ?
                        <Image className={styles['icon']} src={icon} />
                        :
                        <Icon className={styles['icon']} name={'addons'} />
                }
                <div className={styles['label']}>
                    {label}
                </div>
            </div>
            <div className={styles['spacer']} />
            <Checkbox
                className={styles['checkbox']}
                checked={active}
                onClick={onToggle}
            />
        </div>
    );
};

export default Item;
