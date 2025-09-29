// Copyright (C) 2017-2025 Smart code 203358507

import React, { useState } from 'react';
import { MainNavBars, UserProfile } from 'stremio/components';
import styles from './UserProfiles.less';

const userProfiles = [
    {
        id: '536f274e84',
        name: 'Mama',
        avatar: null,
        hasPin: true,
    },
    {
        id: '536f654e84',
        name: 'Papa',
        avatar: null,
        hasPin: true,
    },
    {
        id: '536f274e56',
        name: 'Kid 1',
        avatar: null,
        hasPin: false,
    },
    {
        id: '536f784e84',
        name: 'Kid 2',
        avatar: null,
        hasPin: false,
    },
];

const UserProfiles = () => {
    const [selectedId, setSelectedId] = useState('');

    return (
        <MainNavBars
            className={styles['user-profiles-container']}
            route={'user-profiles'}
        >
            <div className={styles['content']}>
                <div className={styles['title-container']}>Who's watching?</div>
                <div className={styles['profiles-wrapper']}>
                    {userProfiles.map((profile) => <UserProfile key={profile.id} {...profile} selected={profile.id === selectedId} onClick={() => setSelectedId(profile.id)}/>)}
                </div>
            </div>
        </MainNavBars>
    );
};

export default UserProfiles;
