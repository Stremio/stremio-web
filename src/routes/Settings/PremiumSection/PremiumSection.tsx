// Copyright (C) 2017-2024 Smart code 203358507

import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { useContentSettings } from 'stremio/common';
import { Chips, SortableList } from 'stremio/components';
import styles from './PremiumSection.less';

type Props = {
    ctx: Ctx;
};

const PremiumSection = forwardRef(({ ctx }: Props, ref: React.Ref<HTMLDivElement>) => {
    const { t } = useTranslation();
    const { updatePosition, updateVisibility, updateTitle, settings, categories } = useContentSettings(ctx);

    return (
        <div ref={ref} className={styles['section-container']}>
            <div className={styles['section-title']}>{ t('SETTINGS_NAV_PREMIUM') }</div>
            <div className={styles['section-category-container']}>
                <Icon className={classNames(styles['icon'])} name={'addons'} />
                <div className={styles['label']}>{ t('SETTINGS_SECTION_CUSTOMIZE_ADDONS') }</div>
            </div>
            <div className={styles['option-container']}>
                <div className={styles['categories-container']}>
                    <Chips {...categories} type={'category'} />
                    <SortableList
                        className={styles['categories-content']}
                        items={settings}
                        onPositionChanged={updatePosition}
                        onActiveChanged={updateVisibility}
                        onLabelChanged={updateTitle}
                    />
                </div>
            </div>
        </div>
    );
});

export default PremiumSection;
