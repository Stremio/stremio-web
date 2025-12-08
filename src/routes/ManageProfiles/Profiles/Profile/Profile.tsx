// Copyright (C) 2017-2025 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import styles from './Profile.less';
import { Image } from 'stremio/components';

type Props = UserProfile;

const Profile = (props: Props) => {
    const { t } = useTranslation();

    const onClick = useCallback(() => {
        window.location.replace(`#/settings/manage-profiles/${props._id}`);
    }, [props._id]);

    return (
        <div
            className={classNames(styles['profile'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <Image className={styles['avatar']} src={require('/images/default_avatar.png')} alt={'Avatar'} />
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
