// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { withCoreSuspender } from 'stremio/common';
import { useServices } from 'stremio/services';
import { Profile } from './Profile';
import { Placeholder } from './Placeholder';
import useProfiles from 'stremio/common/useProfiles';
import styles from './UserProfiles.less';

const UserProfiles = () => {
    const { t } = useTranslation();
    const { core } = useServices();
    const { currentProfile, userProfiles, switchProfile } = useProfiles();

    const onAdd = useCallback(() => {
        window.location.replace('#/settings/manage-profiles/add');
    }, []);

    const onLogout = useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Logout'
            }
        });
    }, []);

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
                            currentProfile?.isMaster ?
                                <Placeholder onClick={onAdd} variant={'add'} />
                                :
                                <Placeholder onClick={onLogout} variant={'logout'} />
                            : null
                    }
                </div>
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
