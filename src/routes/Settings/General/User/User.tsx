import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAvatar } from 'stremio/common/useAvatar';
import { useProfiles } from 'stremio/common/useProfiles';
import { useCore } from 'stremio/core';
import { Link } from '../../components';
import { Avatar, Button, SupporterBadge } from 'stremio/components';
import Icon from '@stremio/stremio-icons/react';
import styles from './User.less';

type Props = {
    profile: Profile,
};

const User = ({ profile }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const { currentProfile, profilesAvailable } = useProfiles();

    const profileName = React.useMemo(() => {
        if (!profile.auth) return t('ANONYMOUS_USER');

        if (profilesAvailable && currentProfile?.name && !currentProfile.isMaster) return currentProfile.name;

        return profile.auth.user.email;
    }, [profile, currentProfile, profilesAvailable]);

    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        profileGravatar: currentProfile?.gravatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth
    });

    const onLogout = useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Logout'
            }
        });
    }, []);

    return (
        <div className={styles['user']}>
            <div className={styles['user-info-content']}>
                <Avatar className={styles['avatar-container']} src={avatarUrl} />
                <div className={styles['email-logout-container']}>
                    {
                        profile.hasPremium ?
                            <SupporterBadge className={styles['supporter-badge']} />
                            : null
                    }
                    <div className={styles['email-label-container']} title={profileName}>
                        <div className={styles['email-label']}>
                            {profileName}
                        </div>
                    </div>
                    <div className={styles['buttons-container']}>
                        <div className={styles['account-actions']}>
                            {
                                profilesAvailable && currentProfile?.isMaster ?
                                    <Button
                                        className={styles['manage-profiles-button']}
                                        title={t('USER_PROFILES_MANAGE_PROFILES')}
                                        href={'#/manage-profiles'}
                                        target={'_self'}
                                    >
                                        <Icon className={styles['icon']} name={'person-outline-edit'} />
                                        <div className={styles['label']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                                    </Button>
                                    : null
                            }
                            {
                                profile.hasPremium ?
                                    <Link
                                        label={t('SETTINGS_MANAGE_SUBSCRIPTION')}
                                        href={'https://www.stremio.com/acc-settings'}
                                        target={'_blank'}
                                    />
                                    : null
                            }
                        </div>
                        <div className={styles['session-actions']}>
                            {
                                profile.auth !== null ?
                                    <Link
                                        label={t('LOG_OUT')}
                                        onClick={onLogout}
                                    />
                                    :
                                    <Link
                                        label={`${t('LOG_IN')} / ${t('SIGN_UP')}`}
                                        href={'#/intro'}
                                        target={'_self'}
                                    />
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default User;
