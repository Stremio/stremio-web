// Copyright (C) 2017-2024 Smart code 203358507

import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StreamFormatPreferences } from './StreamFormatPreferences';
import { ContentSettings } from './ContentSettings';
import Icon from '@stremio/stremio-icons/react';
import classNames from 'classnames';
import styles from './PremiumSection.less';

type Props = {
    ctx: Ctx;
};

const PremiumSection = forwardRef(({ ctx }: Props, ref: React.Ref<HTMLDivElement>) => {
    const { t } = useTranslation();

    return (
        <div ref={ref} className={styles['section-container']}>
            <div className={styles['section-title']}>{ t('SETTINGS_NAV_PREMIUM') }</div>
            <div className={styles['section-category-container']}>
                <Icon className={classNames(styles['icon'])} name={'addons'} />
                <div className={styles['label']}>{ t('SETTINGS_SECTION_CUSTOMIZE_ADDONS') }</div>
            </div>
            <div className={styles['option-container']}>
                <ContentSettings ctx={ctx} />
            </div>
            <div className={styles['section-category-container']}>
                <Icon className={classNames(styles['icon'])} name={'format'} />
                <div className={styles['label']}>{ t('SETTINGS_STREAM_FORMAT_PREFERENCES') }</div>
            </div>
            <div className={styles['option-container']}>
                <StreamFormatPreferences ctx={ctx} />
            </div>
        </div>
    );
});

export default PremiumSection;
