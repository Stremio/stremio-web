// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import { HorizontalNavBar } from 'stremio/components';
import { Profile } from './Profile';
import styles from './UserProfiles.less';
import { useNavigate } from 'react-router';

type Props = {
    onCurrentProfileSelected?: () => void,
};

const UserProfiles = ({ onCurrentProfileSelected }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { userProfiles, currentProfile, switchProfile } = useProfiles();

    const onSwitchProfile = (profileId?: string, pin?: string) => {
        if (profileId === currentProfile?._id && !pin) {
            if (onCurrentProfileSelected) {
                onCurrentProfileSelected();
            } else {
                navigate('/');
            }

            return;
        }

        switchProfile(profileId, pin);
    };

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
                                onClick={onSwitchProfile}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
