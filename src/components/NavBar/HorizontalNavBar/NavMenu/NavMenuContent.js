// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { useTranslation } = require('react-i18next');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Button } = require('stremio/components');
const { default: Avatar } = require('stremio/components/Avatar');
const { default: SupporterBadge } = require('stremio/components/SupporterBadge');
const { default: useInstallPrompt } = require('stremio/common/useInstallPrompt');
const { withCoreSuspender } = require('stremio/common/CoreSuspender');
const useStreamingServer = require('stremio/common/useStreamingServer');
const { default: useAccountMenu } = require('stremio/common/useAccountMenu');
const styles = require('./styles.less');

const NavMenuContent = ({ onClick, onClose }) => {
    const { t } = useTranslation();
    const { profile, avatarUrl, profileName, showAddons, canManageProfiles, profilesAvailable, handleAuth, playClipboard } = useAccountMenu(onClose);
    const streamingServer = useStreamingServer();
    const install = useInstallPrompt();
    const streamingServerWarningDismissed = React.useMemo(() => {
        return streamingServer.settings !== null && streamingServer.settings.type === 'Ready' || (
            !isNaN(profile.settings.streamingServerWarningDismissed.getTime()) &&
            profile.settings.streamingServerWarningDismissed.getTime() > Date.now()
        );
    }, [profile.settings, streamingServer.settings]);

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
                            profilesAvailable && profile.auth !== null ?
                                <Button className={styles['button-container']} title={t('USER_PROFILES_SWITCH_PROFILE')} href={'#/user-profiles'}>
                                    <Icon name={'replay'} />
                                    <div className={styles['label']}>{t('USER_PROFILES_SWITCH_PROFILE')}</div>
                                </Button>
                                : null
                        }
                        <Button className={styles['button-container']} title={profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')} onClick={handleAuth}>
                            <Icon name={'exit'} />
                            <div className={styles['label']}>{profile.auth === null ? `${t('LOG_IN')} / ${t('SIGN_UP')}` : t('LOG_OUT')}</div>
                        </Button>
                    </div>
                </div>
            </div>
            {
                install !== null ?
                    <div className={styles['nav-menu-section']}>
                        <Button className={styles['nav-menu-option-container']} title={t('INSTALL_APP')} onClick={install}>
                            <Icon className={styles['icon']} name={'download'} />
                            <div className={styles['nav-menu-option-label']}>{t('INSTALL_APP')}</div>
                        </Button>
                    </div>
                    :
                    null
            }
            <div className={styles['nav-menu-section']}>
                {
                    canManageProfiles ?
                        <Button className={styles['nav-menu-option-container']} title={t('USER_PROFILES_MANAGE_PROFILES')} href={'#/manage-profiles'}>
                            <Icon className={styles['icon']} name={'person-outline-edit'} />
                            <div className={styles['nav-menu-option-label']}>{t('USER_PROFILES_MANAGE_PROFILES')}</div>
                            { profile.hasPremium && <SupporterBadge size={'icon-only'} className={styles['nav-menu-option-supporter-badge']} /> }
                        </Button>
                        : null
                }
                <Button className={styles['nav-menu-option-container']} title={ t('SETTINGS') } href={'#/settings'}>
                    <Icon className={styles['icon']} name={'settings'} />
                    <div className={styles['nav-menu-option-label']}>{ t('SETTINGS') }</div>
                </Button>
                {
                    showAddons ?
                        <Button className={styles['nav-menu-option-container']} title={ t('ADDONS') } href={'#/addons'}>
                            <Icon className={styles['icon']} name={'addons-outline'} />
                            <div className={styles['nav-menu-option-label']}>{ t('ADDONS') }</div>
                        </Button>
                        :
                        null
                }
                {
                    profile.features.downloads ?
                        <Button className={styles['nav-menu-option-container']} title={ t('DOWNLOADS') } href={'#/downloads'}>
                            <Icon className={styles['icon']} name={'download'} />
                            <div className={styles['nav-menu-option-label']}>{ t('DOWNLOADS') }</div>
                            { profile.hasPremium && <SupporterBadge size={'icon-only'} className={styles['nav-menu-option-supporter-badge']} /> }
                        </Button>
                        : null
                }
                <Button className={styles['nav-menu-option-container']} title={ t('PLAY_URL_MAGNET_LINK') } onClick={playClipboard}>
                    <Icon className={styles['icon']} name={'magnet-link'} />
                    <div className={styles['nav-menu-option-label']}>{ t('PLAY_URL_MAGNET_LINK') }</div>
                </Button>
                <Button className={styles['nav-menu-option-container']} title={ t('HELP_FEEDBACK') } href={'https://stremio.zendesk.com/'} target={'_blank'} rel={'noreferrer'}>
                    <Icon className={styles['icon']} name={'help'} />
                    <div className={styles['nav-menu-option-label']}>{ t('HELP_FEEDBACK') }</div>
                </Button>
            </div>
        </div>
    );
};

NavMenuContent.propTypes = {
    onClick: PropTypes.func,
    onClose: PropTypes.func.isRequired,
};

const NavMenuContentFallback = () => (
    <div className={styles['nav-menu-container']} />
);

module.exports = withCoreSuspender(NavMenuContent, NavMenuContentFallback);
