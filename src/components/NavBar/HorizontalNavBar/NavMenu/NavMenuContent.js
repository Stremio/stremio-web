// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { useTranslation } = require('react-i18next');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { useServices } = require('stremio/services');
const { Button } = require('stremio/components');
const { default: Avatar } = require('stremio/components/Avatar');
const { default: SupporterBadge } = require('stremio/components/SupporterBadge');
const { useFullscreen } = require('stremio/common/Fullscreen');
const useProfile = require('stremio/common/useProfile');
const { default: useAvatar } = require('stremio/common/useAvatar');
const usePWA = require('stremio/common/usePWA');
const { default: usePlayUrl } = require('stremio/common/usePlayUrl');
const useToast = require('stremio/common/Toast/useToast');
const { withCoreSuspender } = require('stremio/common/CoreSuspender');
const { usePlatform } = require('stremio/common/Platform');
const useStreamingServer = require('stremio/common/useStreamingServer');
const { useProfiles } = require('stremio/common/useProfiles');
const styles = require('./styles.less');

const NavMenuContent = ({ onClick }) => {
    const { t } = useTranslation();
    const { core } = useServices();
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const currentProfileId = currentProfile?._id;
    const canManageAddons = currentProfile?.canManageAddons;
    const showAddonsNav = React.useMemo(() => {
        return !(profile.hasPremium && canManageAddons === false);
    }, [profile.hasPremium, canManageAddons, currentProfileId]);
    const streamingServer = useStreamingServer();
    const { handlePlayUrl } = usePlayUrl();
    const toast = useToast();
    const [fullscreen, requestFullscreen, exitFullscreen] = useFullscreen();
    const [isIOSPWA, isAndroidPWA] = usePWA();
    const platform = usePlatform();
    const streamingServerWarningDismissed = React.useMemo(() => {
        return streamingServer.settings !== null && streamingServer.settings.type === 'Ready' || (
            !isNaN(profile.settings.streamingServerWarningDismissed.getTime()) &&
            profile.settings.streamingServerWarningDismissed.getTime() > Date.now()
        );
    }, [profile.settings, streamingServer.settings]);
    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth
    });
    const profileName = React.useMemo(() => {
        if (!profile.auth) return t('ANONYMOUS_USER');

        if (profile.hasPremium && currentProfile.name) return currentProfile.name;

        return profile.auth.user.email;
    }, [profile, currentProfile]);

    const logoutButtonOnClick = React.useCallback(() => {
        core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'Logout'
            }
        });
    }, []);
    const onPlayMagnetLinkClick = React.useCallback(async () => {
        try {
            const clipboardText = await navigator.clipboard.readText();
            const handled = await handlePlayUrl(clipboardText);
            if (!handled) {
                toast.show({
                    type: 'error',
                    title: 'Clipboard does not contain a valid URL or magnet link.',
                    timeout: 5000
                });
            }
        } catch(e) {
            console.error(e);
        }
    }, [handlePlayUrl]);
    return (
        <div className={classnames(styles['nav-menu-container'], 'animation-fade-in', { [styles['with-warning']]: !streamingServerWarningDismissed })} onClick={onClick}>
            <div className={styles['user-info-container']}>
                <Avatar className={styles['avatar-container']} src={avatarUrl} />
                <div className={styles['user-info-details']}>
                    <div className={styles['email-container']}>
                        { profile.hasPremium && <SupporterBadge className={styles['supporter-badge']} />}
                        <div className={styles['email-label']}>{profileName}</div>
                    </div>
                    <div className={styles['buttons-container']}>
                        {
                            profile.hasPremium && profile.auth !== null ?
                                <Button className={styles['button-container']} title={t('USER_PROFILES_SWITCH_PROFILE')} href={'#/settings/user-profiles'}>
                                    <Icon name={'replay'} />
                                    <div className={styles['label']}>{t('USER_PROFILES_SWITCH_PROFILE')}</div>
                                </Button>
                                : null
                        }
                        <Button className={styles['button-container']} title={profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')} href={profile.auth === null ? '#/intro' : null} onClick={profile.auth !== null ? logoutButtonOnClick : null}>
                            <Icon name="exit" />
                            <div className={styles['label']}>{profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')}</div>
                        </Button>
                    </div>
                </div>
            </div>
            {
                !isIOSPWA && !isAndroidPWA ?
                    <div className={styles['nav-menu-section']}>
                        <Button className={styles['nav-menu-option-container']} title={fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN')} onClick={fullscreen ? exitFullscreen : requestFullscreen}>
                            <Icon className={styles['icon']} name={fullscreen ? 'minimize' : 'maximize'} />
                            <div className={styles['nav-menu-option-label']}>{fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN')}</div>
                        </Button>
                    </div>
                    :
                    null
            }
            <div className={styles['nav-menu-section']}>
                {
                    profile.hasPremium && !profile.auth.user.parent_id ?
                        <Button className={styles['nav-menu-option-container']} title={t('USER_PROFILES_MANAGE_PROFILES')} href={'#/settings/manage-profiles'}>
                            <Icon className={styles['icon']} name={'person-outline-edit'} />
                            <div className={styles['nav-menu-option-label']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                        </Button>
                        : null
                }
                <Button className={styles['nav-menu-option-container']} title={ t('SETTINGS') } href={'#/settings'}>
                    <Icon className={styles['icon']} name={'settings'} />
                    <div className={styles['nav-menu-option-label']}>{ t('SETTINGS') }</div>
                </Button>
                {
                    showAddonsNav ?
                        <Button className={styles['nav-menu-option-container']} title={ t('ADDONS') } href={'#/addons'}>
                            <Icon className={styles['icon']} name={'addons-outline'} />
                            <div className={styles['nav-menu-option-label']}>{ t('ADDONS') }</div>
                        </Button>
                        :
                        null
                }
                {
                    profile.hasPremium ?
                        <Button className={styles['nav-menu-option-container']} title={ t('DOWNLOADS') } href={'#/downloads'}>
                            <Icon className={styles['icon']} name={'download'} />
                            <div className={styles['nav-menu-option-label']}>{ t('DOWNLOADS') }</div>
                        </Button>
                        : null
                }
                <Button className={styles['nav-menu-option-container']} title={ t('PLAY_URL_MAGNET_LINK') } onClick={onPlayMagnetLinkClick}>
                    <Icon className={styles['icon']} name={'magnet-link'} />
                    <div className={styles['nav-menu-option-label']}>{ t('PLAY_URL_MAGNET_LINK') }</div>
                </Button>
                <Button className={styles['nav-menu-option-container']} title={ t('HELP_FEEDBACK') } href={'https://stremio.zendesk.com/'} target={'_blank'}>
                    <Icon className={styles['icon']} name={'help'} />
                    <div className={styles['nav-menu-option-label']}>{ t('HELP_FEEDBACK') }</div>
                </Button>
            </div>
            {
                !platform.isMobile &&
                    <div className={styles['nav-menu-section']}>
                        <Button className={styles['nav-menu-option-container']} title={ t('TERMS_OF_SERVICE') } href={'https://www.stremio.com/tos'} target={'_blank'}>
                            <div className={styles['nav-menu-option-label']}>{ t('TERMS_OF_SERVICE') }</div>
                        </Button>
                        <Button className={styles['nav-menu-option-container']} title={ t('PRIVACY_POLICY') } href={'https://www.stremio.com/privacy'} target={'_blank'}>
                            <div className={styles['nav-menu-option-label']}>{ t('PRIVACY_POLICY') }</div>
                        </Button>
                        {
                            profile.auth !== null ?
                                <Button className={styles['nav-menu-option-container']} title={ t('USER_PANEL') } href={'https://www.stremio.com/acc-settings'} target={'_blank'}>
                                    <div className={styles['nav-menu-option-label']}>{ t('USER_PANEL') }</div>
                                </Button>
                                :
                                null
                        }
                    </div>
            }
        </div>
    );
};

NavMenuContent.propTypes = {
    onClick: PropTypes.func
};

const NavMenuContentFallback = () => (
    <div className={styles['nav-menu-container']} />
);

module.exports = withCoreSuspender(NavMenuContent, NavMenuContentFallback);
