// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import Avatar from 'stremio/components/Avatar';
import { useAvatar } from 'stremio/common/useAvatar';
import styles from './ProfileAvatar.less';

type Props = {
    className?: string,
    profile: UserProfile | undefined,
};

const ProfileAvatar = ({ className, profile }: Props) => {
    const { avatarUrl } = useAvatar({
        profileAvatar: profile?.avatar,
        profileGravatar: profile?.gravatar,
    });

    return (
        <Avatar className={classNames(className, styles['profile-avatar'])} src={profile !== undefined ? avatarUrl : null} small />
    );
};

export default ProfileAvatar;
