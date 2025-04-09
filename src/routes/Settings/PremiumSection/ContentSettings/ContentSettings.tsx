// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { Chips, SortableList } from 'stremio/components';
import styles from './ContentSettings.less'
import { useContentSettings } from 'stremio/common';

type Props = {
    ctx: Ctx;
};

const ContentSettings = ({ ctx }: Props) => {
    const { updatePosition, updateVisibility, updateTitle, settings, categories } = useContentSettings(ctx);

    return (
        <div className={styles['categories-container']}>
            <Chips {...categories} />
            <SortableList
                className={styles['categories-content']}
                items={settings}
                onPositionChanged={updatePosition}
                onActiveChanged={updateVisibility}
                onLabelChanged={updateTitle}
            />
        </div>
    )
};

export default ContentSettings;