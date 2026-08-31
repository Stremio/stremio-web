// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import styles from './Profile.less';
import { Avatar } from 'stremio/components';
import { useAvatar } from 'stremio/common/useAvatar';

type Props = UserProfile;

const Profile = (props: Props) => {
    const { t } = useTranslation();

    const { avatarUrl } = useAvatar({
        profileAvatar: props.avatar,
        profileGravatar: props.gravatar,
    });

    const onClick = useCallback(() => {
        window.location.replace(`#/manage-profiles/${props._id}`);
    }, [props._id]);

    return (
        <div
            className={classNames(styles['profile'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <Avatar
                className={styles['avatar']}
                src={avatarUrl}
            />
            <div className={styles['content']}>
                <div className={styles['name']}>{props.name}</div>
                {
                    props.isMaster ?
                        <div className={styles['master']}>{t('USER_PROFILES_ADMIN')}</div>
                        : null
                }
            </div>
        </div>
    );
};

export default Profile;
