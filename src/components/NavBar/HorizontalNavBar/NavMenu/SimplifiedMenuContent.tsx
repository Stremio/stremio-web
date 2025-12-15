// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { useServices } from 'stremio/services';
import { Button } from 'stremio/components';
import useProfile from 'stremio/common/useProfile';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import styles from './styles.less';

type Props = {
    onClick: () => void;
};

const SimplifiedMenuContent = ({ onClick }: Props) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const profile = useProfile();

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
                <div
                    className={styles['avatar-container']}
                    style={{
                        backgroundImage: profile?.auth?.user.avatar ?
                            `url('${profile.auth.user.avatar}')`
                            :
                            `url('${require('/images/avatar-0.png')}')`
                    }}
                />
                <div className={styles['user-info-details']}>
                    <div className={styles['email-container']}>
                        { profile.hasPremium && <div className={styles['premium-label']}>{t('USER_PROFILES_LABEL')}</div>}
                        <div className={styles['email-label']}>{profile?.auth?.user.email}</div>
                    </div>
                    <div className={styles['buttons-container']}>
                        <Button className={styles['button-container']} title={profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')} href={profile.auth === null ? '#/intro' : null} onClick={profile.auth !== null ? logoutButtonOnClick : null}>
                            <Icon name="exit" />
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
