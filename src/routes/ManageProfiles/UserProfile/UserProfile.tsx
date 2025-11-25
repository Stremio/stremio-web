// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import styles from './UserProfile.less';
import { Image } from 'stremio/components';

type Props = UserProfile & {
    onClick: (profileId?: string, pin?: string) => Promise<void>;
};

const UserProfile = (props: Props) => {
    const { t } = useTranslation();

    const onClick = () => {
        if (props.onClick) {
            props.onClick(props._id);
        }
    };

    return (
        <div
            className={classNames(styles['user-profile'], { [styles['selected']]: props.selected })}
            onClick={onClick}
        >
            <Image className={styles['avatar']} src={require('/images/default_avatar.png')} />
            <div className={styles['name-wrapper']}>
                <div className={styles['name']}>{props.name}</div>
                {
                    props.isMaster ?
                        <div className={styles['master']}>{t('PREMIUM_ADMIN')}</div>
                        : null
                }
            </div>
        </div>
    );
};

export default UserProfile;
