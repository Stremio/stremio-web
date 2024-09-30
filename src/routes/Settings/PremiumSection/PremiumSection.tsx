// Copyright (C) 2017-2024 Smart code 203358507

import React, { forwardRef } from 'react';
import { Chips, SortableList, useContentSettings } from 'stremio/common';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './PremiumSection.less';
import classNames from 'classnames';

type Props = {
    ctx: Ctx;
}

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
                    <Chips
                        {...categories}
                        scenario={'category'}
                        scrollIntoView={false}
                    />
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
    )
});

export default PremiumSection