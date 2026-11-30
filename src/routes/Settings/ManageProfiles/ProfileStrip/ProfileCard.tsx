// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { useAvatar } from 'stremio/common/useAvatar';
import { Avatar, Button, SupporterBadge } from 'stremio/components';
import styles from './ProfileStrip.less';

type Props = {
    profile: UserProfile,
    selected: boolean,
    picker?: boolean,
    onSelect: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const ProfileCard = ({ profile, selected, picker, onSelect }: Props) => {
    const { t } = useTranslation();
    const { avatarUrl } = useAvatar({
        profileAvatar: profile.avatar,
        profileGravatar: profile.gravatar,
    });

    return (
        <Button
            className={classNames(styles['card'], { [styles['selected']]: selected, [styles['locked']]: profile.locked })}
            href={picker ? undefined : `#/settings/manage-profiles/${profile._id}`}
            title={profile.name}
            aria-current={selected && !picker ? 'page' : undefined}
            aria-pressed={picker ? selected : undefined}
            data-profile={profile._id}
            onClick={onSelect}
        >
            <Avatar className={styles['avatar']} src={avatarUrl} />
            <div className={styles['name']}>{profile.name}</div>
            <div className={styles['role']}>
                {profile.isMaster ? t('USER_PROFILES_ADMIN') : null}
                {profile.locked ? <SupporterBadge size={'icon-only'} /> : null}
            </div>
        </Button>
    );
};

export default ProfileCard;
