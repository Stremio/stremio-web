// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useServices } from 'stremio/services';
import { Button, Avatar } from 'stremio/components';
import useProfile from 'stremio/common/useProfile';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import { useProfiles } from 'stremio/common/useProfiles';
import { useAvatar } from 'stremio/common/useAvatar';

import styles from './styles.less';

type Props = {
    onClick: () => void;
};

const SimplifiedMenuContent = ({ onClick }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const profile = useProfile();
    const { currentProfile } = useProfiles();

    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth
    });

    const logoutButtonOnClick = React.useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Logout'
            }
        });
    }, []);

    return (
        <div className={classnames(styles['nav-menu-container'], 'animation-fade-in' )} onClick={onClick}>
            <div className={styles['user-info-container']}>
                <Avatar className={styles['avatar-container']} src={avatarUrl} />
                <div className={styles['user-info-details']}>
                    <div className={styles['email-container']}>
                        { profile.hasPremium && <div className={styles['premium-label']}>{t('USER_PROFILES_LABEL')}</div>}
                        <div className={styles['email-label']}>{currentProfile?.name}</div>
                    </div>
                    <div className={styles['buttons-container']}>
                        <Button className={styles['button-container']} title={profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')} href={profile.auth === null ? '#/intro' : undefined} onClick={profile.auth !== null ? logoutButtonOnClick : undefined}>
                            <Icon name={'exit'} />
                            <div className={styles['label']}>{t('LOG_OUT')}</div>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SimplifiedMenuContentFallback = () => (
    <div className={styles['nav-menu-container']} />
);

export default withCoreSuspender(SimplifiedMenuContent, SimplifiedMenuContentFallback);
