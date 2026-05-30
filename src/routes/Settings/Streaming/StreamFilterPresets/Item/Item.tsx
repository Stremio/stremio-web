// Copyright (C) 2017-2025 Smart code 203358507

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, RadioButton } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import styles from './Item.less';
import classNames from 'classnames';

type Props = {
    id: string;
    name: string;
    include: string[];
    exclude: string[];
    selected?: boolean;
    onSelect: (id: string) => void;
    onDelete: (id: string) => void;
};

const Item = memo(({ id, name, include, exclude, selected, onSelect, onDelete }: Props) => {
    const { t } = useTranslation();

    const handleSelect = () => {
        onSelect(id);
    };

    const stopPropagation = (event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
    };

    const handleDelete = (event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
        onDelete(id);
    };

    return (
        <div className={classNames(styles['preset-item'], { [styles['selected']]: selected })} onClick={handleSelect}>
            <div onClick={stopPropagation}>
                <RadioButton
                    className={styles['selectable']}
                    selected={selected}
                    onChange={handleSelect}
                    toggleable
                />
            </div>
            <div className={styles['info']}>
                <div className={styles['name']}>{name}</div>
                {include.length > 0 && (
                    <div className={styles['keywords']}>
                        {include.map((keyword, index) => (
                            <span key={index} className={classNames(styles['keyword'], styles['include'])}>
                                {keyword}
                            </span>
                        ))}
                    </div>
                )}
                {exclude.length > 0 && (
                    <div className={styles['keywords']}>
                        {exclude.map((keyword, index) => (
                            <span key={index} className={classNames(styles['keyword'], styles['exclude'])}>
                                {keyword}
                            </span>
                        ))}
                    </div>
                )}
            </div>
            <Button
                className={styles['action']}
                onClick={handleDelete}
                aria-label={`${t('DELETE')} ${name}`}
            >
                <Icon name={'bin'} className={styles['icon']} />
                <div className={styles['label']}>{t('DELETE')}</div>
            </Button>
        </div>
    );
});

export default Item;
