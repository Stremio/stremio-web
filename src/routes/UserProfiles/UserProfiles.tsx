// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useProfiles, withCoreSuspender } from 'stremio/common';
import { Button, HorizontalNavBar } from 'stremio/components';
import { useCore } from 'stremio/core';
import { Profile } from './Profile';
import styles from './UserProfiles.less';
import { useNavigate } from 'react-router';

type Props = {
    isOffline?: boolean,
    onRequestDownloads?: () => void,
    onCurrentProfileSelected?: () => void,
};

const UserProfiles = ({ isOffline, onRequestDownloads, onCurrentProfileSelected }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const core = useCore();
    const { userProfiles, currentProfile, switchProfile } = useProfiles();

    const onLogout = React.useCallback(() => {
        core.transport.dispatch({ action: 'Ctx', args: { action: 'Logout' } });
    }, []);

    const onSwitchProfile = (profileId?: string, pin?: string) => {
        if (profileId === currentProfile?._id && !pin) {
            if (onCurrentProfileSelected) {
                onCurrentProfileSelected();
            } else {
                navigate('/');
            }

            return;
        }

        switchProfile(profileId, pin);
    };

    return (
        <div className={styles['user-profiles-container']}>
            <HorizontalNavBar
                className={styles['horizontal-nav-bar']}
                navMenu={true}
                hidden={true}
            />
            <div className={styles['content']}>
                <div className={styles['title-container']}>
                    {t('USER_PROFILES_SWITCH_PROFILE_TITLE')}
                </div>
                <div className={styles['profiles-wrapper']}>
                    {userProfiles.map((profile: UserProfile) => {
                        return (
                            <Profile
                                key={profile._id}
                                {...profile}
                                onClick={onSwitchProfile}
                            />
                        );
                    })}
                </div>
                <div className={styles['actions']}>
                    {
                        isOffline ?
                            <Button className={styles['button']} onClick={onRequestDownloads}>
                                <Icon className={styles['button-icon']} name={'download'} />
                                <div className={styles['label']}>{t('DOWNLOADS')}</div>
                            </Button>
                            : null
                    }
                    <Button className={styles['button']} title={t('LOG_OUT')} onClick={onLogout}>
                        <Icon className={styles['button-icon']} name={'exit'} />
                        <div className={styles['label']}>{t('LOG_OUT')}</div>
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default withCoreSuspender(UserProfiles);
