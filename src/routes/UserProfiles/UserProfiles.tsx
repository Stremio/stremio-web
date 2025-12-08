// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { withCoreSuspender } from 'stremio/common';
import { Profile } from './Profile';
import useProfiles from 'stremio/common/useProfiles';
import styles from './UserProfiles.less';

import { Placeholder } from './Placeholder';

const UserProfiles = () => {
    const { t } = useTranslation();
    const { userProfiles, switchProfile } = useProfiles();

    const onAdd = () => {
        window.location.replace('#/settings/manage-profiles/add');
    };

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
                    {
                        userProfiles.length < 6 ?
                            <Placeholder onClick={onAdd} />
                            : null
                    }
                </div>
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
