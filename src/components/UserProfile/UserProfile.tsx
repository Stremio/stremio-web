// Copyright (C) 2017-2025 Smart code 203358507
import React from 'react';
import classNames from 'classnames';
import styles from './UserProfile.less';
import Image from '../Image';

type Props = {
    id: string,
    name: string,
    avatar?: string | null,
    hasPin?: boolean,
    size?: 'large' | 'small',
    layout?: 'horizontal' | 'vertical',
    selected?: boolean,
    onClick?: () => void,
};

const UserProfile = (props: Props) => {
    const renderAvatarFallback = React.useCallback(() => (
        <div className={styles['avatar-placeholder']}>
            {props.name?.slice(0, 1).toUpperCase()}
        </div>
    ), []);

    return <div
        className={
            classNames(styles['user-profile'],
            { [styles['horizontal']]: props.layout === 'horizontal'},
            { [styles['selected']]: props.selected })
        }
        onClick={props.onClick}
    >
        <Image
            className={styles['avatar']}
            src={props.avatar || ''}
            alt={' '}
            renderFallback={renderAvatarFallback}
        />
        <div className={styles['name']}>
            {props.name}
        </div>
    </div>;
};

export default UserProfile;
