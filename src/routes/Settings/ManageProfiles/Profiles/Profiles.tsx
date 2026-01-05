// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import Profile from './Profile';
import Placeholder from './Placeholder';
import styles from './Profiles.less';

type Props = {
    selected: string | null;
    profiles: UserProfile[];
};

const Profiles = ({ selected, profiles }: Props) => {
    return (
        <div className={styles['profiles']}>
            {profiles.map((profile) => {
                return (
                    <Profile
                        key={profile._id}
                        {...profile}
                        selected={profile._id === selected}
                    />
                );
            })}
            {
                profiles.length < 6 ?
                    <Placeholder selected={selected === 'add'} />
                    : null
            }
        </div>
    );
};

export default Profiles;

