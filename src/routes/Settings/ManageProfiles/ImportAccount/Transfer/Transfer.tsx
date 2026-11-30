// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import Icon from '@stremio/stremio-icons/react';
import { useAvatar } from 'stremio/common/useAvatar';
import { Avatar } from 'stremio/components';
import styles from './Transfer.less';

type Props = {
    email: string,
    name: string,
    profile?: UserProfile,
    flowing?: boolean,
};

const Transfer = ({ email, name, profile, flowing }: Props) => {
    const { avatarUrl } = useAvatar({
        profileAvatar: profile?.avatar,
        profileGravatar: profile?.gravatar,
    });

    return (
        <div className={styles['transfer']}>
            <div className={styles['side']}>
                <div className={styles['initial']}>{email.charAt(0).toUpperCase()}</div>
                <div className={styles['label']} title={email}>{email}</div>
            </div>
            <div className={styles['flow']}>
                {
                    flowing ?
                        <React.Fragment>
                            <span className={styles['dot']} />
                            <span className={styles['dot']} />
                            <span className={styles['dot']} />
                        </React.Fragment>
                        :
                        <Icon className={styles['arrow']} name={'chevron-forward'} />
                }
            </div>
            <div className={styles['side']}>
                <Avatar className={styles['avatar']} src={avatarUrl} />
                <div className={styles['label']} title={name}>{name}</div>
            </div>
        </div>
    );
};

export default Transfer;
