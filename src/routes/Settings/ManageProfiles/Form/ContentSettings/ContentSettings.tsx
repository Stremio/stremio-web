import React from 'react';
import { Chips, SortableList } from 'stremio/components';
import useTranslate from 'stremio/common/useTranslate';
import { useContentSettings } from 'stremio/common';
import styles from './ContentSettings.less';

type Props = {
    contentSettings: ContentSettings;
    profileId: string;
};

const ContentSettings = ({ contentSettings, profileId }: Props) => {
    const translate = useTranslate();
    const {
        settings,
        categories,
        updatePosition,
        updateVisibility,
        updateTitle,
    } = useContentSettings({ contentSettings, variant: 'profilesManager', profileId });

    return (
        <div className={styles['profile-content-settings']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{translate.string('CONTENT_SETTINGS')}</div>
                <div className={styles['description']}>{translate.string('CONTENT_SETTINGS_DESCRIPTION')}</div>
            </div>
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
