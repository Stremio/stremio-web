// Copyright (C) 2017-2025 Smart code 203358507

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, RadioButton } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import styles from './Item.less';
import classNames from 'classnames';

type Props = {
    name: string;
    keywords: string[];
    selected?: boolean;
    onSelect: (name: string) => void;
    onDelete: (name: string) => void;
};

const Item = memo(({ name, keywords, selected, onSelect, onDelete }: Props) => {
    const { t } = useTranslation();

    const handleSelect = () => {
        onSelect(name);
    };

    const handleDelete = () => {
        onDelete(name);
    };

    return (
        <div className={classNames(styles['preset-item'], { [styles['selected']]: selected })}>
            <RadioButton
                className={styles['selectable']}
                selected={selected}
                onChange={handleSelect}
            />
            <div className={styles['info']}>
                <div className={styles['name']}>{name}</div>
                <div className={styles['keywords']}>
                    {keywords.map((keyword, index) => (
                        <span key={index} className={styles['keyword']}>
                            {keyword}
                        </span>
                    ))}
                </div>
            </div>
            <Button
                className={styles['action']}
                onClick={handleDelete}
                aria-label={`${t('DELETE')} ${name}`}
            >
                <Icon name={'bin'} />
                <div className={styles['label']}>{t('DELETE')}</div>
            </Button>
        </div>
    );
});

export default Item;
