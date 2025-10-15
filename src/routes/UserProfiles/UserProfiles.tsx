// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { USER_PROFILES } from 'stremio/common/CONSTANTS';
import { UserProfile } from 'stremio/components';
import styles from './UserProfiles.less';

const UserProfiles = () => {
    const [selectedId, setSelectedId] = useState(USER_PROFILES[0].id);

    const navigateToProfiles = () => {
        window.location = `#/manage-profiles/${selectedId}`;
    };

    const navToAddProfile = () => {
        window.location = '#/manage-profiles/add';
    };

    return (
        <div
            className={styles['user-profiles-container']}
        >
            <div className={styles['content']}>
                <div className={styles['title-container']}>Who&apos;s watching?</div>
                <div className={styles['profiles-wrapper']}>
                    {USER_PROFILES.map((profile) => <UserProfile
                        key={profile.id}
                        {...profile}
                        selected={profile.id === selectedId}
                        onClick={() => setSelectedId(profile.id)}
                        shouldShowPinModal
                    />)}
                    {
                        USER_PROFILES.length < 6 ?
                            <UserProfile id="add" name={'Add profile'} onClick={navToAddProfile} />
                            : null
                    }
                </div>
            </div>
        </div>
    );
};

export default UserProfiles;
