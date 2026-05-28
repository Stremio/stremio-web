// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from '../styles.less';

const Welcome = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['welcome-step']}>
            <img
                className={styles['welcome-image']}
                src={require('/assets/images/stremur-subscriptions@2x.png')}
                alt=""
            />
            <h1 className={styles['title']}>{t('WELCOME_SUPPORTERS_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_SUPPORTERS_BODY')}</p>
        </div>
    );
};

export default Welcome;
