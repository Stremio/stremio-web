// Copyright (C) 2017-2025 Smart code 203358507

import React, { useEffect } from 'react';
import { MainNavBars, UserProfile } from 'stremio/components';
import styles from './ManageProfiles.less';
import { USER_PROFILES } from 'stremio/common/CONSTANTS';

type Props = {
    urlParams: {
        id: string | null,
    }
};

const ManageProfiles = ({ urlParams }: Props) => {
    const profileId = urlParams.id;

    useEffect(() => {
        if (!profileId) {
            navigateToProfile(USER_PROFILES[0].id);
        }
    }, [urlParams]);

    const navigateToProfile = (id: string) => {
        window.location.replace(`#/manage-profiles/${id}`);
    };

    return (
        <MainNavBars
            className={styles['manage-profiles-container']}
            route={'manage-profiles'}
        >
            <div className={styles['content-wrapper']}>
                <div className={styles['title-container']}>Manage Profiles</div>
                <div className={styles['content']}>
                    <div className={styles['profiles-wrapper']}>
                        {USER_PROFILES.map((profile) => <UserProfile
                            key={profile.id}
                            {...profile}
                            selected={profile.id === profileId}
                            onClick={() => navigateToProfile(profile.id)}
                            layout='horizontal'
                        />)}
                    </div>
                    <div className={styles['settings-wrapper']}>
                        settings
                    </div>
                </div>
            </div>
        </MainNavBars>
    );
};

export default ManageProfiles;
