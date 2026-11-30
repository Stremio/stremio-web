// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from '../styles.less';

const ITEMS = [
    { label: 'Popular Movies', icon: 'movies' },
    { label: 'Top Series', icon: 'series' },
];

const OrganizeContent = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['organize-preview']}>
                {ITEMS.map((item) => (
                    <div key={item.label} className={styles['organize-item']}>
                        <Icon className={styles['organize-handle']} name={'drag-handle'} />
                        <div className={styles['organize-info']}>
                            <Icon className={styles['organize-icon']} name={item.icon} />
                            <div className={styles['organize-label']}>{item.label}</div>
                        </div>
                        <div className={styles['organize-toggle']}>
                            <div className={styles['organize-toggle-knob']} />
                        </div>
                    </div>
                ))}
            </div>
            <h1 className={styles['title']}>{t('WELCOME_ORGANIZE_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_ORGANIZE_BODY')}</p>
        </div>
    );
};

export default OrganizeContent;
