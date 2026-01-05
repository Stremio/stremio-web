// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { withCoreSuspender } from 'stremio/common';
import useProfiles from 'stremio/common/useProfiles';
import { HorizontalNavBar } from 'stremio/components';
import { Profile } from './Profile';
import styles from './UserProfiles.less';

const UserProfiles = () => {
    const { t } = useTranslation();
    const { userProfiles, switchProfile } = useProfiles();

    return (
        <div className={styles['user-profiles-container']}>
            <HorizontalNavBar
                className={styles['horizontal-nav-bar']}
                navMenu={true}
                simplified={true}
            />
            <div className={styles['content']}>
                <div className={styles['title-container']}>
                    {t('USER_PROFILES_SWITCH_PROFILE_TITLE')}
                </div>
                <div className={styles['profiles-wrapper']}>
                    {userProfiles.map((profile: UserProfile) => {
                        return (
                            <Profile
                                key={profile._id}
                                {...profile}
                                onClick={switchProfile}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
