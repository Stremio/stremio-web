// Copyright (C) 2017-2025 Smart code 203358507

import React, { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './Item.less';
import classNames from 'classnames';

type Props = {
    name: string;
    keywords: string[];
    isSelected: boolean;
    onSelect: () => void;
    onDelete: () => void;
};

const Item = memo(({ name, keywords, isSelected, onSelect, onDelete }: Props) => {
    const { t } = useTranslation();

    const handleSelect = useCallback(() => {
        onSelect();
    }, [onSelect]);

    const handleDelete = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete();
    }, [onDelete]);

    return (
        <div
            className={classNames(styles['preset-item'], { [styles['selected']]: isSelected })}
            onClick={handleSelect}
        >
            <div className={styles['selection-indicator']} />
            <div className={styles['preset-info']}>
                <div className={styles['preset-name']}>{name}</div>
                <div className={styles['keywords-container']}>
                    {keywords.map((keyword, index) => (
                        <span key={index} className={styles['keyword-tag']}>
                            {keyword}
                        </span>
                    ))}
                </div>
            </div>
            <div className={styles['actions']}>
                <button
                    className={styles['delete-button']}
                    onClick={handleDelete}
                    aria-label={`${t('DELETE')} ${name}`}
                >
                    <Icon name="delete" />
                    <span>{t('DELETE')}</span>
                </button>
            </div>
        </div>
    );
});

export default Item;