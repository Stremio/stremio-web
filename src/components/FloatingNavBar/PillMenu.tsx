// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback } from 'react';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import Avatar from 'stremio/components/Avatar';
import SupporterBadge from 'stremio/components/SupporterBadge';
import NavMenu from 'stremio/components/NavBar/HorizontalNavBar/NavMenu';
import useAccountMenu from 'stremio/common/useAccountMenu';
import useInstallPrompt from 'stremio/common/useInstallPrompt';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import { useTranslation } from 'react-i18next';
import classnames from 'classnames';
import { Link } from 'react-router-dom';
import styles from './FloatingNavBar.less';

type Props = {
    hidden?: boolean;
};

type LabelProps = {
    ref: React.Ref<HTMLDivElement>;
    className: string;
    children: React.ReactNode;
    onClick: React.MouseEventHandler<HTMLDivElement>;
    profile: Profile;
    avatar: string | null;
    menuOpen: boolean;
};

const PillMenu = memo(({ hidden }: Props) => {
    const renderLabel = useCallback(({ ref, className, children, onClick, profile, avatar, menuOpen }: LabelProps) => (
        <div ref={ref} className={className}>
            <Button
                className={classnames(styles['action-button'], { [styles['action-button-active']]: menuOpen })}
                tabIndex={-1}
                onClick={onClick}
            >
                {profile.hasPremium && avatar ? (
                    <Avatar className={styles['trigger-avatar']} src={avatar} small />
                ) : (
                    <Icon className={styles['action-icon']} name={'person-outline'} />
                )}
            </Button>
            {children}
        </div>
    ), []);
    const renderMenu = useCallback(({ onClose }: DropdownProps) => <PillMenuDropdownWrapped onClose={onClose} />, []);

    return <NavMenu hidden={hidden} portal={true} menuClassName={styles['profile-menu-popup']} renderLabel={renderLabel} renderMenu={renderMenu} />;
});

PillMenu.displayName = 'PillMenu';

type DropdownProps = {
    onClose: () => void;
};

const PillMenuDropdown = ({ onClose }: DropdownProps) => {
    const { t } = useTranslation();
    const { profile, avatarUrl, profileName, showAddons, canManageProfiles, profilesAvailable, logout, playClipboard } = useAccountMenu(onClose);
    const install = useInstallPrompt();
    const onInstallClick = useCallback(() => {
        onClose();
        install?.();
    }, [onClose, install]);

    return (
        <div className={styles['profile-menu']}>
            <div className={styles['profile-header']}>
                <Avatar className={styles['profile-avatar']} src={avatarUrl} small />
                <div className={styles['profile-info']}>
                    {profilesAvailable && <div className={styles['profile-badge']}>{t('USER_PROFILES_LABEL')}</div>}
                    <div className={styles['profile-email']}>{profileName}</div>
                    <div className={styles['profile-buttons']}>
                        {profilesAvailable && profile.auth !== null && (
                            <Link to={'/user-profiles'} className={styles['profile-action']} onClick={onClose}>
                                <Icon className={styles['profile-action-icon']} name={'replay'} />
                                {t('USER_PROFILES_SWITCH_PROFILE')}
                            </Link>
                        )}
                        {profile.auth === null ? (
                            <Link to={'/intro'} className={styles['profile-action']} onClick={onClose}>
                                {t('LOG_IN')} / {t('SIGN_UP')}
                            </Link>
                        ) : (
                            <div className={styles['profile-action']} onClick={logout}>
                                <Icon className={styles['profile-action-icon']} name={'exit'} />
                                {t('LOG_OUT')}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className={styles['profile-menu-divider']} />
            {install !== null && (
                <div className={styles['profile-menu-item']} onClick={onInstallClick}>
                    <Icon className={styles['profile-menu-icon']} name={'download'} />
                    <span>{t('INSTALL_APP')}</span>
                </div>
            )}
            {canManageProfiles && (
                <Link to={'/manage-profiles'} className={styles['profile-menu-item']} onClick={onClose}>
                    <Icon className={styles['profile-menu-icon']} name={'person-outline-edit'} />
                    <span className={styles['profile-menu-item-label']}>{t('USER_PROFILES_MANAGE_PROFILES')}</span>
                    <SupporterBadge size={'icon-only'} />
                </Link>
            )}
            {showAddons && (
                <Link to={'/addons'} className={styles['profile-menu-item']} onClick={onClose}>
                    <Icon className={styles['profile-menu-icon']} name={'addons-outline'} />
                    <span>{t('ADDONS')}</span>
                </Link>
            )}
            <Link to={'/settings'} className={styles['profile-menu-item']} onClick={onClose}>
                <Icon className={styles['profile-menu-icon']} name={'settings'} />
                <span>{t('SETTINGS')}</span>
            </Link>
            {profile.features.downloads && (
                <Link to={'/downloads'} className={styles['profile-menu-item']} onClick={onClose}>
                    <Icon className={styles['profile-menu-icon']} name={'download'} />
                    <span className={styles['profile-menu-item-label']}>{t('DOWNLOADS')}</span>
                    <SupporterBadge size={'icon-only'} />
                </Link>
            )}
            <div className={styles['profile-menu-item']} onClick={playClipboard}>
                <Icon className={styles['profile-menu-icon']} name={'magnet-link'} />
                <span>{t('PLAY_URL_MAGNET_LINK')}</span>
            </div>
            <a href={'https://stremio.zendesk.com/'} target={'_blank'} rel={'noreferrer'} className={styles['profile-menu-item']} onClick={onClose}>
                <Icon className={styles['profile-menu-icon']} name={'help'} />
                <span>{t('HELP_FEEDBACK')}</span>
            </a>
        </div>
    );
};

PillMenuDropdown.displayName = 'PillMenuDropdown';

const PillMenuDropdownFallback = () => null;
const PillMenuDropdownWrapped = withCoreSuspender(PillMenuDropdown, PillMenuDropdownFallback);

export default PillMenu;
