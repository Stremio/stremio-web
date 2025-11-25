// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import useProfiles from 'stremio/common/useProfiles';
import { UserProfile } from 'stremio/components';
import { UserProfile as Profile } from 'stremio/types/models/Ctx';
import styles from './UserProfiles.less';
import { useModelState } from 'stremio/common';

const UserProfiles = () => {
    const { t } = useTranslation();
    const ctx = useModelState({ model: 'ctx' });
    const { userProfiles, switchProfile } = useProfiles(ctx);

    // const onAdd = () => {
    //     window.location.href = '#/manage-profiles/add';
    // };

    return (
        <div className={styles['user-profiles-container']}>
            <div className={styles['content']}>
                <div className={styles['title-container']}>
                    {t('PREMIUM_SWITCH_ACCOUNT_TITLE')}
                </div>
                <div className={styles['profiles-wrapper']}>
                    {userProfiles.map((profile: Profile) => {
                        return (
                            <UserProfile
                                key={profile._id}
                                {...profile}
                                selected={profile._id === ctx.profile.auth.user._id}
                                onClick={switchProfile}
                            />
                        );
                    })}
                </div>
                {/* here add the placeholder for the add profile button */}
            </div>
        </div>
    );
};

export default UserProfiles;
