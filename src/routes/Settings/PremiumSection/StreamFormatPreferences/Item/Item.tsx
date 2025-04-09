// Copyright (C) 2017-2025 Smart code 203358507

import React, { memo, useCallback, useMemo } from 'react';
import { SortableItem } from 'stremio/components';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Icon from '@stremio/stremio-icons/react';
import styles from './Item.less';
import classNames from 'classnames';

type Props = {
    enabled: boolean;
    format: string;
    onToggle: (format: string) => void;
    onRemove: (format: string) => void;
};

const Item = memo(({ enabled, format, onToggle, onRemove }: Props) => {
    const { t } = useTranslation();

    const handleToggle = useCallback(() => {
        onToggle(format);
    }, [format]);

    const handleRemove = useCallback(() => {
        onRemove(format);
    }, [format]);

    return (
        <SortableItem
            key={format}
            id={format}
            className={styles['item']}
        >
            <Icon className={styles['drag-icon']} name={'drag'} />
            <span className={styles['label']}>{format}</span>
            <div className={styles['actions']}>
                <button
                    className={styles['button']}
                    onClick={handleToggle}
                    aria-label={enabled ? t('DISABLE') : t('ENABLE')}
                >
                    <Icon name={enabled ? 'visibility' : 'visibility-off'} />
                </button>
                <button
                    className={styles['button']}
                    onClick={handleRemove}
                    aria-label={`${t('REMOVE')} ${format}`}
                >
                    <Icon name="close" />
                </button>
            </div>
        </SortableItem>
    )
});

export default Item;