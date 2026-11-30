// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import styles from '../styles.less';

const AllSet = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={classnames(styles['feature-icon'], styles['feature-icon-success'])}>
                <svg className={styles['check-svg']} viewBox={'0 0 24 24'}>
                    <path d={'M6 12.5 L10.5 17 L18 8'} pathLength={'1'} />
                </svg>
            </div>
            <h1 className={styles['title']}>{t('WELCOME_ALL_SET_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_ALL_SET_BODY')}</p>
        </div>
    );
};

export default AllSet;
