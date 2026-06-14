// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import { default as Avatar } from 'stremio/components/Avatar';
import SupporterBadge from 'stremio/components/SupporterBadge';
import useProfile from 'stremio/common/useProfile';
import { useProfiles } from 'stremio/common/useProfiles';
import { useAvatar } from 'stremio/common/useAvatar';
import { default as usePlayUrl } from 'stremio/common/usePlayUrl';
import useToast from 'stremio/common/Toast/useToast';
import { useCore } from 'stremio/core';
import { withCoreSuspender } from 'stremio/common/CoreSuspender';
import { useTranslation } from 'react-i18next';
import classnames from 'classnames';
import { Link } from 'react-router-dom';
import styles from './FloatingNavBar.less';

type Props = {
    simplified?: boolean;
};

const PillMenu = memo(({ simplified }: Props) => {
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth,
    });
    const showAvatar = profile.hasPremium && avatarUrl;

    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState({ top: 0, right: 0 });

    const toggle = useCallback(() => {
        setOpen((prev) => !prev);
    }, []);

    useEffect(() => {
        if (open && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            setPos({ top: rect.bottom + 8, right: window.innerWidth - rect.right });
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const close = (e: MouseEvent) => {
            const target = e.target as Node;
            if (triggerRef.current?.contains(target)) return;
            if (dropdownRef.current?.contains(target)) return;
            setOpen(false);
        };
        const escape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };

        window.addEventListener('mousedown', close);
        window.addEventListener('keydown', escape);
        return () => {
            window.removeEventListener('mousedown', close);
            window.removeEventListener('keydown', escape);
        };
    }, [open]);

    return (
        <>
            <Button
                ref={triggerRef}
                className={classnames(styles['action-button'], { [styles['action-button-active']]: open })}
                tabIndex={-1}
                onClick={toggle}
            >
                {showAvatar ? (
                    <div className={styles['trigger-avatar']} style={{ backgroundImage: `url('${avatarUrl}')` }} />
                ) : (
                    <Icon className={styles['action-icon']} name={'person-outline'} />
                )}
            </Button>
            {open && createPortal(
                <div ref={dropdownRef}>
                    <PillMenuDropdownWrapped
                        pos={pos}
                        onClose={() => setOpen(false)}
                        simplified={simplified}
                    />
                </div>,
                document.body,
            )}
        </>
    );
});

PillMenu.displayName = 'PillMenu';

type DropdownProps = {
    pos: { top: number; right: number };
    onClose: () => void;
    simplified?: boolean;
};

const PillMenuDropdown = ({ pos, onClose, simplified }: DropdownProps) => {
    const { t } = useTranslation();
    const core = useCore();
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const { handlePlayUrl } = usePlayUrl();
    const toast = useToast();

    const canManageAddons = currentProfile?.canManageAddons;
    const showAddons = useMemo(() => {
        return !(profile.hasPremium && canManageAddons === false);
    }, [profile.hasPremium, canManageAddons]);

    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth,
    });

    const profileName = useMemo(() => {
        if (!profile.auth) return t('ANONYMOUS_USER');
        if (profile.hasPremium && currentProfile?.name) return currentProfile.name;
        return profile.auth.user.email;
    }, [profile, currentProfile]);

    const onLogout = useCallback(() => {
        core.transport.dispatch({ action: 'Ctx', args: { action: 'Logout' } });
        onClose();
    }, [onClose]);

    const onPlayUrl = useCallback(async () => {
        onClose();
        try {
            const text = await navigator.clipboard.readText();
            const handled = await handlePlayUrl(text);
            if (!handled) {
                toast.show({ type: 'error', title: 'Clipboard does not contain a valid URL or magnet link.', timeout: 5000 });
            }
        } catch (e) {
            console.error(e);
        }
    }, [handlePlayUrl, toast, onClose]);

    return (
        <div className={styles['profile-menu']} style={{ top: pos.top, right: pos.right }}>
            <div className={styles['profile-header']}>
                <Avatar className={styles['profile-avatar']} src={avatarUrl} small />
                <div className={styles['profile-info']}>
                    {profile.hasPremium && <div className={styles['profile-badge']}>{t('USER_PROFILES_LABEL')}</div>}
                    <div className={styles['profile-email']}>{profileName}</div>
                    <div className={styles['profile-buttons']}>
                        {!simplified && profile.hasPremium && profile.auth !== null && (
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
                            <div className={styles['profile-action']} onClick={onLogout}>
                                <Icon className={styles['profile-action-icon']} name={'exit'} />
                                {t('LOG_OUT')}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {!simplified && (
                <>
                    <div className={styles['profile-menu-divider']} />
                    {profile.hasPremium && profile.auth !== null && !profile.auth.user.parent_id && (
                        <Link to={'/manage-profiles'} className={styles['profile-menu-item']} onClick={onClose}>
                            <Icon className={styles['profile-menu-icon']} name={'person-outline-edit'} />
                            <span className={styles['profile-menu-item-label']}>{t('USER_PROFILES_MANAGE_PROFILES')}</span>
                            <SupporterBadge size={'icon-only'} className={styles['profile-menu-supporter-badge']} />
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
                            <SupporterBadge size={'icon-only'} className={styles['profile-menu-supporter-badge']} />
                        </Link>
                    )}
                    <div className={styles['profile-menu-item']} onClick={onPlayUrl}>
                        <Icon className={styles['profile-menu-icon']} name={'magnet-link'} />
                        <span>{t('PLAY_URL_MAGNET_LINK')}</span>
                    </div>
                    <a href={'https://stremio.zendesk.com/'} target={'_blank'} rel={'noreferrer'} className={styles['profile-menu-item']} onClick={onClose}>
                        <Icon className={styles['profile-menu-icon']} name={'help'} />
                        <span>{t('HELP_FEEDBACK')}</span>
                    </a>
                </>
            )}
        </div>
    );
};

PillMenuDropdown.displayName = 'PillMenuDropdown';

const PillMenuDropdownFallback = () => null;
const PillMenuDropdownWrapped = withCoreSuspender(PillMenuDropdown, PillMenuDropdownFallback);

export default PillMenu;
