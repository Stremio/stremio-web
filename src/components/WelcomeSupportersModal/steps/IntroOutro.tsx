// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from '../styles.less';

const TIMELINE = {
    elapsed: '04:12',
    duration: '22:48',
};

const IntroOutro = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['player-preview']}>
                <div className={styles['player-screen']}>
                    <div className={styles['skip-button']}>
                        <svg className={styles['skip-button-border']} preserveAspectRatio={'none'}>
                            <rect width={'100%'} height={'100%'} rx={'24'} ry={'24'} pathLength={'1'} />
                        </svg>
                        <Icon name={'skip-forward'} />
                        <span>{t('PLAYER_SKIP_INTRO')}</span>
                    </div>
                </div>
                <div className={styles['player-controls']}>
                    <div className={styles['player-time']}>{TIMELINE.elapsed}</div>
                    <div className={styles['player-progress']}>
                        <div className={styles['player-progress-fill']} />
                    </div>
                    <div className={styles['player-time']}>{TIMELINE.duration}</div>
                </div>
            </div>
            <h1 className={styles['title']}>{t('WELCOME_INTRO_OUTRO_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_INTRO_OUTRO_BODY')}</p>
        </div>
    );
};

export default IntroOutro;
