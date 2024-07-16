// Copyright (C) 2017-2024 Smart code 203358507

import React, { useState } from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Image from 'stremio/common/Image';
import Checkbox from 'stremio/common/Checkbox';
import styles from './Item.less';

type Props = {
    id: string,
    icon: string,
    label: string,
    position: number,
    active: boolean,
    onSourceChange: (id: string) => void,
    onDestinationChange: (index: number) => void,
    onConfirm: () => void,
    onCancel: () => void,
    onActiveChanged: (id: string, visibility: boolean) => void,
};

const Item = ({ id, icon, label, position, active, onSourceChange, onDestinationChange, onConfirm, onCancel, onActiveChanged }: Props) => {
    const [hidden, setHidden] = useState(false);
    const [hovering, setHovering] = useState(false);

    const onDragStart = () => {
        setHidden(true);
        onSourceChange(id);
    };

    const onDragEnd = () => {
        setHidden(false);
        onCancel();
    };

    const onDragEnter = () => {
        setHovering(true);
        onDestinationChange(position);
    };

    const onDragLeave = () => {
        setHovering(false);
    };

    const onDragOver = () => {
        setHovering(true);
    };

    const onDrop = () => {
        setHovering(false);
        onConfirm();
    };

    const onToggle = () => {
        onActiveChanged && onActiveChanged(id, !active);
    };
    
    return (
        <div
            className={classNames(styles['item'], { [styles['hidden']]: hidden, [styles['hovering']]: hovering })}
            draggable
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
        >
            <Icon className={styles['handle']} name={'drag-handle'} />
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