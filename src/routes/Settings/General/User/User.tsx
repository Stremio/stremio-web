import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useServices } from 'stremio/services';
import { useAvatar } from 'stremio/common/useAvatar';
import { useProfiles } from 'stremio/common/useProfiles';
import { Link } from '../../components';
import { Avatar } from 'stremio/components';
import styles from './User.less';

type Props = {
    profile: Profile,
};

const User = ({ profile }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const { currentProfile } = useProfiles();

    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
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
                    <div className={styles['email-label-container']} title={profile.auth === null ? t('ANONYMOUS_USER') : profile.auth.user.email}>
                        <div className={styles['email-label']}>
                            {profile.auth === null ? t('ANONYMOUS_USER') : profile.auth.user.email}
                        </div>
                    </div>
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
    );
};

export default User;
