// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from '../styles.less';

const POSTERS = [
    { background: 'linear-gradient(160deg, #2a1d4f 0%, #6a2c8f 100%)' },
    { background: 'linear-gradient(160deg, #1d3f4f 0%, #2a8f8a 100%)' },
    { background: 'linear-gradient(160deg, #4f2a1d 0%, #c75a3a 100%)' },
    { background: 'linear-gradient(160deg, #1d3a2a 0%, #4a8f5a 100%)' },
    { background: 'linear-gradient(160deg, #4f1d3a 0%, #b03a6a 100%)' },
];

const Cinemeta = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['catalog-preview']}>
                <div className={styles['catalog-header']}>
                    <div className={styles['catalog-title']}>{t('Recommendations')}</div>
                    <div className={styles['catalog-see-all']}>
                        <span>{t('BUTTON_SEE_ALL')}</span>
                        <Icon name={'chevron-forward'} />
                    </div>
                </div>
                <div className={styles['catalog-row']}>
                    {POSTERS.map((poster, i) => (
                        <div key={i} className={styles['catalog-poster']} style={{ background: poster.background }} />
                    ))}
                </div>
            </div>
            <h1 className={styles['title']}>{t('WELCOME_CINEMETA_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_CINEMETA_BODY')}</p>
        </div>
    );
};

export default Cinemeta;
