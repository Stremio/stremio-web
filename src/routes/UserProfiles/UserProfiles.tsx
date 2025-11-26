// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import useProfiles from 'stremio/common/useProfiles';
import { AddProfileButton, UserProfile } from 'stremio/components';
import { UserProfile as Profile } from 'stremio/types/models/Ctx';
import styles from './UserProfiles.less';
import { useModelState } from 'stremio/common';

const UserProfiles = () => {
    const { t } = useTranslation();
    const ctx = useModelState({ model: 'ctx' });
    const { userProfiles, switchProfile } = useProfiles(ctx as Ctx);

    const onAdd = () => {
        window.location.href = '#/manage-profiles/add';
    };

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
                                onClick={switchProfile}
                            />
                        );
                    })}
                    {
                        userProfiles.length < 6 ?
                            <AddProfileButton onClick={onAdd} />
                            : null
                    }
                </div>
            </div>
        </div>
    );
};

export default UserProfiles;
