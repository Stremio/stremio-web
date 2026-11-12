// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { Chips, SortableList } from 'stremio/components';
import { useContentSettings } from 'stremio/common';
import styles from './ContentSettings.less';

type Props = {
    ctx: Ctx;
};

const ContentSettings = ({ ctx }: Props) => {
    const { updatePosition, updateVisibility, updateTitle, settings, categories } = useContentSettings({
        contentSettings: ctx.contentSettings,
        variant: 'ctx',
    });

    return (
        <div className={styles['content-settings']}>
            <Chips {...categories} type={'category'} scrollable={false} />
            <SortableList
                className={styles['categories-content']}
                items={settings}
                onPositionChanged={updatePosition}
                onActiveChanged={updateVisibility}
                onLabelChanged={updateTitle}
            />
        </div>
    );
};

export default ContentSettings;
