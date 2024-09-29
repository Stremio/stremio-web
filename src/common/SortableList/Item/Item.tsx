// Copyright (C) 2017-2024 Smart code 203358507

import React, { useMemo, useRef } from 'react';
import classNames from 'classnames';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Icon from '@stremio/stremio-icons/react';
import Image from 'stremio/common/Image';
import Checkbox from 'stremio/common/Checkbox';
import TextInput from 'stremio/common/TextInput';
import Button from 'stremio/common/Button';
import useBinaryState from 'stremio/common/useBinaryState';
import styles from './Item.less';

type Props = {
    id: string,
    icon: string,
    label: string,
    active: boolean,
    onActiveChanged: (id: string, visibility: boolean) => void,
    onLabelChanged: (id: string, name: string | null) => void,
};

const Item = ({ id, icon, label, active, onActiveChanged, onLabelChanged }: Props) => {
    const textInputRef = useRef<HTMLInputElement>(null);
    
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });

    const [labelEditMode, enterLabelEditMode, exitLabelEditMode] = useBinaryState();

    const style = useMemo(() => ({
        transform: CSS.Transform.toString(transform),
        transition: transition,
        zIndex: isDragging ? 99 : undefined,
    }), [transform, transition, isDragging]);

    const onToggle = () => {
        onActiveChanged && onActiveChanged(id, !active);
    };

    const onResetLabel = () => {
        onLabelChanged && onLabelChanged(id, null);
        exitLabelEditMode();
    };

    const onConfirmLabel = () => {
        const label = textInputRef?.current?.value ?? null;
        onLabelChanged && onLabelChanged(id, label);
        exitLabelEditMode();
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
                {
                    labelEditMode ?
                        <TextInput
                            ref={textInputRef}
                            className={styles['text-input']}
                            type={'text'}
                            defaultValue={label}
                        />
                        :
                        <div className={styles['label']} onClick={enterLabelEditMode}>
                            {label}
                        </div>
                }
            </div>
            {
                labelEditMode ?
                    <div className={styles['actions']}>
                        <Button className={styles['button']} onClick={onResetLabel}>
                            <Icon className={styles['icon']} name={'reset'} />
                        </Button>
                        <Button className={styles['button']} onClick={onConfirmLabel}>
                            <Icon className={styles['icon']} name={'checkmark'} />
                        </Button>
                    </div>
                    :
                    <Checkbox
                        className={styles['checkbox']}
                        checked={active}
                        onClick={onToggle}
                    />
            }
        </div>
    );
};

export default Item;
