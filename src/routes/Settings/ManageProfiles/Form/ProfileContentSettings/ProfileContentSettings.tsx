import React from 'react';
import { Chips, SortableList } from 'stremio/components';
import useTranslate from 'stremio/common/useTranslate';
import useProfileContentSettings from './useProfileContentSettings';
import styles from './ProfileContentSettings.less';

type Props = {
    contentSettings: ContentSettings;
    profileId: string;
};

const ProfileContentSettings = ({ contentSettings, profileId }: Props) => {
    const translate = useTranslate();
    const {
        items,
        categories,
        updatePosition,
        updateVisibility,
        updateTitle,
    } = useProfileContentSettings(contentSettings, profileId);

    return (
        <div className={styles['profile-content-settings']}>
            <div className={styles['header']}>
                <div className={styles['title']}>{translate.string('CONTENT_SETTINGS')}</div>
            </div>
            <Chips {...categories} type={'category'} scrollable={false} />
            <SortableList
                className={styles['categories-content']}
                items={items}
                onPositionChanged={updatePosition}
                onActiveChanged={updateVisibility}
                onLabelChanged={updateTitle}
            />
        </div>
    );
};

export default ProfileContentSettings;
