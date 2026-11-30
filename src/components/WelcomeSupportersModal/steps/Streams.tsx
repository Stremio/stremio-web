// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import styles from '../styles.less';

const PRESETS = [
    {
        name: 'My old TV',
        include: ['1080p', 'x264'],
        exclude: ['x265', 'HEVC', '4K'],
    },
    {
        name: 'Laptop',
        include: ['4K', 'HEVC', 'HDR'],
        exclude: ['720p'],
    },
    {
        name: 'Phone',
        include: ['720p'],
        exclude: ['4K', 'HEVC'],
    },
];

const Streams = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['presets-preview']}>
                {PRESETS.map((preset) => (
                    <div key={preset.name} className={styles['preset-row']}>
                        <div className={styles['preset-radio']}>
                            <div className={styles['preset-radio-dot']} />
                        </div>
                        <div className={styles['preset-info']}>
                            <div className={styles['preset-name']}>{preset.name}</div>
                            <div className={styles['preset-keywords']}>
                                {preset.include.map((keyword) => (
                                    <span key={`in-${keyword}`} className={classnames(styles['preset-keyword'], styles['preset-keyword-include'])}>
                                        {keyword}
                                    </span>
                                ))}
                                {preset.exclude.map((keyword) => (
                                    <span key={`ex-${keyword}`} className={classnames(styles['preset-keyword'], styles['preset-keyword-exclude'])}>
                                        {keyword}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <h1 className={styles['title']}>{t('WELCOME_STREAMS_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_STREAMS_BODY')}</p>
        </div>
    );
};

export default Streams;
