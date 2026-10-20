// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback } from 'react';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import Avatar from 'stremio/components/Avatar';
import SupporterBadge from 'stremio/components/SupporterBadge';
import NavMenu from 'stremio/components/NavBar/HorizontalNavBar/NavMenu';
import useAccountMenu from 'stremio/common/useAccountMenu';
import useInstallPrompt from 'stremio/common/useInstallPrompt';
import useFullscreen from 'stremio/common/Fullscreen';
import usePWA from 'stremio/common/usePWA';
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
    const { t } = useTranslation();
    const renderLabel = useCallback(({ ref, className, children, onClick, profile, avatar, menuOpen }: LabelProps) => (
        <div ref={ref} className={className}>
            <Button
                className={classnames(styles['round'], { [styles['open']]: menuOpen })}
                aria-label={t('ACCOUNT')}
                tabIndex={-1}
                onClick={onClick}
            >
                {profile.hasPremium && avatar ? (
                    <Avatar className={styles['trigger-avatar']} src={avatar} small />
                ) : (
                    <Icon className={styles['icon']} name={'person-outline'} />
                )}
            </Button>
            {children}
        </div>
    ), [t]);
    const renderMenu = useCallback(({ onClose }: DropdownProps) => <PillMenuDropdownWrapped onClose={onClose} />, []);

    return <NavMenu hidden={hidden} portal={true} menuClassName={styles['profile-menu-popup']} renderLabel={renderLabel} renderMenu={renderMenu} />;
});

PillMenu.displayName = 'PillMenu';

type DropdownProps = {
    onClose: () => void;
};

const PillMenuDropdown = ({ onClose }: DropdownProps) => {
    const { t } = useTranslation();
    const { profile, avatarUrl, profileName, showAddons, canManageProfiles, logout, playClipboard } = useAccountMenu(onClose);
    const install = useInstallPrompt();
    const onInstallClick = useCallback(() => {
        onClose();
        install?.();
    }, [onClose, install]);
    const [fullscreen, requestFullscreen, exitFullscreen, , fullscreenSupported] = useFullscreen();
    const [isIOSPWA] = usePWA();
    const onFullscreenClick = useCallback(() => {
        onClose();
        fullscreen ? exitFullscreen() : requestFullscreen();
    }, [onClose, fullscreen, exitFullscreen, requestFullscreen]);

    return (
        <div className={styles['profile-menu']}>
            <div className={styles['profile-card']}>
                <div className={styles['profile-header']}>
                    <Avatar className={styles['profile-avatar']} src={avatarUrl} small />
                    <div className={styles['profile-info']}>
                        {profile.hasPremium && <div className={styles['profile-badge']}>{t('USER_PROFILES_LABEL')}</div>}
                        <div className={styles['profile-email']}>{profileName}</div>
                    </div>
                </div>
                <div className={styles['profile-buttons']}>
                    {profile.hasPremium && profile.auth !== null && (
                        <Link to={'/user-profiles'} className={styles['profile-action']} onClick={onClose}>
                            <Icon className={styles['profile-action-icon']} name={'replay'} />
                            {t('USER_PROFILES_SWITCH_PROFILE')}
                        </Link>
                    )}
                    {profile.auth === null ? (
                        <Link to={'/intro'} className={classnames(styles['profile-action'], styles['primary'])} onClick={onClose}>
                            {t('LOG_IN')} / {t('SIGN_UP')}
                        </Link>
                    ) : (
                        <Button className={styles['profile-action']} onClick={logout}>
                            <Icon className={styles['profile-action-icon']} name={'exit'} />
                            {t('LOG_OUT')}
                        </Button>
                    )}
                </div>
            </div>
            {!isIOSPWA && fullscreenSupported && (
                <Button className={classnames(styles['profile-menu-item'], styles['phone-only'])} onClick={onFullscreenClick}>
                    <Icon className={styles['profile-menu-icon']} name={fullscreen ? 'minimize' : 'maximize'} />
                    <span>{fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN')}</span>
                </Button>
            )}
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
            {profile.hasPremium && (
                <Link to={'/downloads'} className={styles['profile-menu-item']} onClick={onClose}>
                    <Icon className={styles['profile-menu-icon']} name={'download'} />
                    <span className={styles['profile-menu-item-label']}>{t('DOWNLOADS')}</span>
                    <SupporterBadge size={'icon-only'} />
                </Link>
            )}
            <Button className={styles['profile-menu-item']} onClick={playClipboard}>
                <Icon className={styles['profile-menu-icon']} name={'magnet-link'} />
                <span>{t('PLAY_URL_MAGNET_LINK')}</span>
            </Button>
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
