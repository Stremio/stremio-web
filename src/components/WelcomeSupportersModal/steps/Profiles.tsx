// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { getAvatarUrl } from 'stremio/common/useAvatar';
import styles from '../styles.less';

const PROFILES = [
    { name: 'Papa', avatar: 0, admin: true, selected: true },
    { name: 'Mama', avatar: 3, admin: false, selected: false },
    { name: 'Kid', avatar: 7, admin: false, selected: false },
];

const Profiles = () => {
    const { t } = useTranslation();
    return (
        <div className={styles['feature-step']}>
            <div className={styles['profiles-preview']}>
                {PROFILES.map((profile) => (
                    <div
                        key={profile.name}
                        className={classnames(styles['profile-row'], { [styles['profile-row-selected']]: profile.selected })}
                    >
                        <img className={styles['profile-avatar']} src={getAvatarUrl(profile.avatar) ?? undefined} alt="" />
                        <div className={styles['profile-meta']}>
                            <div className={styles['profile-name']}>{profile.name}</div>
                            {profile.admin ? <div className={styles['profile-admin']}>{t('USER_PROFILES_ADMIN')}</div> : null}
                        </div>
                    </div>
                ))}
                <div className={styles['profile-row']}>
                    <div className={styles['profile-add-icon']}>
                        <Icon name={'add'} />
                    </div>
                    <div className={styles['profile-meta']}>
                        <div className={styles['profile-name']}>{t('USER_PROFILES_ADD_PROFILE')}</div>
                    </div>
                </div>
            </div>
            <h1 className={styles['title']}>{t('WELCOME_PROFILES_TITLE')}</h1>
            <p className={styles['subtitle']}>{t('WELCOME_PROFILES_BODY')}</p>
        </div>
    );
};

export default Profiles;
