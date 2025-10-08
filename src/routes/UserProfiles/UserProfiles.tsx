// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { Button, MainNavBars, UserProfile } from 'stremio/components';
import styles from './UserProfiles.less';
import { USER_PROFILES } from 'stremio/common/CONSTANTS';

const UserProfiles = () => {
    const [selectedId, setSelectedId] = useState(USER_PROFILES[0].id);

    const navigateToProfiles = () => {
        window.location = `#/manage-profiles/${selectedId}`;
    };

    const navToAddProfile = () => {
        window.location = '#/manage-profiles/add';
    };

    return (
        <MainNavBars
            className={styles['user-profiles-container']}
            route={'user-profiles'}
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
                        USER_PROFILES.length < 5 ?
                            <UserProfile id="add" name={'Add profile'} onClick={navToAddProfile} />
                            : null
                    }
                </div>
                <Button className={styles['button']} onClick={navigateToProfiles}>
                    <div className={styles['label']}>Manage profiles</div>
                </Button>
            </div>
        </MainNavBars>
    );
};

export default UserProfiles;
