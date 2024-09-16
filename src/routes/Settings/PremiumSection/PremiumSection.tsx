// Copyright (C) 2017-2024 Smart code 203358507

import React, { forwardRef } from 'react';
import { Chips, SortableList, useContentSettings } from 'stremio/common';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from '../styles.less';
import classNames from 'classnames';

type Props = {
    ctx: Ctx;
}

const PremiumSection = forwardRef(({ ctx }: Props, ref) => {
    const { t } = useTranslation();
    const { updatePosition, updateVisibility, settings, categories } = useContentSettings(ctx);

    return (
        <div ref={ref as React.Ref<HTMLDivElement>} className={styles['section-container']}>
            <div className={styles['section-title']}>{t('PREMIUM_SECTION_TITLE')}</div>
            <div className={styles['section-category-container']}>
                <Icon className={classNames(styles['icon'], styles['handle'])} name={'addons'} />
                <div className={styles['label']}>{t('CUSTOMIZE_ADDONS')}</div>
            </div>
            <div className={styles['option-container']}>
                <div className={styles['categories-container']}>
                    <Chips
                        {...categories}
                        className={styles['categories']}
                        childrenClassName={styles['category']}
                        scenario={'category'}
                        scrollIntoView={false}
                    />
                    <SortableList
                        className={styles['categories-content']}
                        items={settings}
                        onPositionChanged={updatePosition}
                        onActiveChanged={updateVisibility}
                    />
                </div>
            </div>
        </div>
    )
});

export default PremiumSection