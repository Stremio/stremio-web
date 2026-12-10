// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from '../styles.less';

const DOWNLOAD = {
    title: 'Night of the Living Dead (1968) 1080p',
    progress: '62.4%',
    size: '1.24 GB of 2.00 GB',
    speed: '12.5 MB/s',
};

const Downloads = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['download-preview']}>
                <div className={styles['download-content']}>
                    <div className={styles['download-header']}>
                        <div className={styles['download-title']}>{DOWNLOAD.title}</div>
                        <div className={styles['download-progress']}>{DOWNLOAD.progress}</div>
                    </div>
                    <div className={styles['download-bar']}>
                        <div className={styles['download-fill']} style={{ width: DOWNLOAD.progress }} />
                    </div>
                    <div className={styles['download-footer']}>
                        <div className={styles['download-info']}>
                            <Icon className={styles['download-icon']} name={'download'} />
                            <span>{DOWNLOAD.size}</span>
                        </div>
                        <div className={styles['download-speed']}>{DOWNLOAD.speed}</div>
                    </div>
                </div>
                <div className={styles['download-actions']}>
                    <Icon className={styles['download-action-icon']} name={'pause'} />
                    <Icon className={styles['download-action-icon']} name={'bin'} />
                </div>
            </div>
            <h1 className={styles['title']}>{t('WELCOME_DOWNLOADS_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_DOWNLOADS_BODY')}</p>
        </div>
    );
};

export default Downloads;
