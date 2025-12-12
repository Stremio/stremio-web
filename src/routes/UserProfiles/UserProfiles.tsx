// Copyright (C) 2017-2025 Smart code 203358507

import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { withCoreSuspender } from 'stremio/common';
import useProfiles from 'stremio/common/useProfiles';
import Menu from './Menu';
import { Profile } from './Profile';
import styles from './UserProfiles.less';

const UserProfiles = () => {
    const { t } = useTranslation();
    const { currentProfile, userProfiles, switchProfile } = useProfiles();

    useEffect(() => {
        if (!currentProfile?.sessionExpired || !currentProfile?.hasPin) {
            return;
        }

        const handleHashChange = () => {
            const currentHash = window.location.hash;
            if (!currentHash.includes('user-profiles')) {
                window.location.href = '#/user-profiles';
            }
        };

        window.addEventListener('hashchange', handleHashChange);

        return () => {
            window.removeEventListener('hashchange', handleHashChange);
        };
    }, [currentProfile]);

    return (
        <div className={styles['user-profiles-container']}>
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
                <Menu profile={currentProfile} />
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
