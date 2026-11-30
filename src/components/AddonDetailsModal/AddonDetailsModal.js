// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const { useTranslation } = require('react-i18next');
const PropTypes = require('prop-types');
const { deepEqual } = require('fast-equals');
const { useCore } = require('stremio/core');
const ModalDialog = require('stremio/components/ModalDialog');
const { withCoreSuspender } = require('stremio/common/CoreSuspender');
const { usePlatform } = require('stremio/common/Platform');
const useProfile = require('stremio/common/useProfile');
const { useProfiles } = require('stremio/common/useProfiles');
const AddonDetailsWithRemoteAndLocalAddon = withRemoteAndLocalAddon(require('./AddonDetails'));
const useAddonDetails = require('./useAddonDetails');
const receivesWatchActivity = require('./receivesWatchActivity');
const styles = require('./styles');

function withRemoteAndLocalAddon(AddonDetails) {
    const withRemoteAndLocalAddon = ({ remoteAddon, localAddon, ...props }) => {
        const addon = remoteAddon !== null && remoteAddon.content.type === 'Ready' ?
            remoteAddon.content.content
            :
            localAddon !== null ?
                localAddon
                :
                null;
        if (addon === null) {
            return null;
        }

        return (
            <AddonDetails
                {...props}
                id={addon.manifest.id}
                name={addon.manifest.name}
                version={addon.manifest.version}
                background={addon.manifest.background}
                logo={addon.manifest.logo}
                description={addon.manifest.description}
                types={addon.manifest.types}
                transportUrl={addon.transportUrl}
                official={addon.flags.official}
                receivesWatchActivity={receivesWatchActivity(addon.manifest)}
            />
        );
    };
    withRemoteAndLocalAddon.displayName = 'withRemoteAndLocalAddon';
    return withRemoteAndLocalAddon;
}

const AddonDetailsModal = ({ transportUrl, onCloseRequest }) => {
    const { t } = useTranslation();
    const core = useCore();
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();
    const platform = usePlatform();
    const addonDetails = useAddonDetails(transportUrl);
    const { localAddon } = addonDetails;
    const remoteAddon = addonDetails.remoteAddon?.content.type === 'Ready' ? addonDetails.remoteAddon.content.content : null;
    const canInstallAddon = remoteAddon !== null && !remoteAddon.manifest.behaviorHints.configurationRequired;
    const canUpgradeAddon = canInstallAddon && localAddon !== null &&
        localAddon.transportUrl === remoteAddon.transportUrl &&
        !localAddon.flags.protected && !remoteAddon.flags.protected &&
        !deepEqual(localAddon.manifest, remoteAddon.manifest);
    const [applyForAll, setApplyForAll] = React.useState(false);
    const canToggleAddon = localAddon !== null || canInstallAddon;
    const addonCheckboxes = React.useMemo(() => profile.features.profiles && currentProfile?.isMaster && userProfiles.length > 1 && canToggleAddon ? [
        {
            label: t('ADDON_APPLY_FOR_ALL_PROFILES'),
            checked: applyForAll,
            onChange: () => setApplyForAll((value) => !value),
        }
    ] : [], [profile, userProfiles, currentProfile, canToggleAddon, applyForAll, setApplyForAll]);
    const [watchActivityTrusted, setWatchActivityTrusted] = React.useState(false);
    const requiresWatchActivityTrust = canInstallAddon &&
        (localAddon === null || (canUpgradeAddon && !receivesWatchActivity(localAddon.manifest))) &&
        receivesWatchActivity(remoteAddon.manifest);
    const modalCheckboxes = React.useMemo(() => requiresWatchActivityTrust ? [
        {
            label: t('ADDON_WATCH_ACTIVITY_TRUST'),
            checked: watchActivityTrusted,
            onChange: () => setWatchActivityTrusted((value) => !value),
        }
    ] : [], [t, requiresWatchActivityTrust, watchActivityTrusted]);
    const modalButtons = React.useMemo(() => {
        const cancelButton = {
            className: styles['cancel-button'],
            label: t('BUTTON_CANCEL'),
            props: {
                onClick: (event) => {
                    if (typeof onCloseRequest === 'function') {
                        onCloseRequest({
                            type: 'cancel',
                            reactEvent: event,
                            nativeEvent: event.nativeEvent
                        });
                    }
                }
            }
        };
        const configureButton = remoteAddon?.manifest.behaviorHints.configurable ?
            {
                className: styles['configure-button'],
                label: t('ADDON_CONFIGURE'),
                props: {
                    onClick: (event) => {
                        platform.openExternal(transportUrl.replace('manifest.json', 'configure'));
                        if (typeof onCloseRequest === 'function') {
                            onCloseRequest({
                                type: 'configure',
                                reactEvent: event,
                                nativeEvent: event.nativeEvent
                            });
                        }
                    }
                }
            }
            :
            null;
        const updateButton = canUpgradeAddon ?
            {
                className: styles['update-button'],
                label: t('ADDON_UPGRADE'),
                props: {
                    disabled: requiresWatchActivityTrust && !watchActivityTrusted,
                    onClick: () => {
                        if (requiresWatchActivityTrust && !watchActivityTrusted) {
                            return;
                        }
                        core.transport.dispatch({
                            action: 'Ctx',
                            args: {
                                action: 'UpgradeAddon',
                                args: { ...remoteAddon, flags: localAddon.flags }
                            }
                        });
                    }
                }
            }
            :
            null;
        const toggleButton = localAddon !== null ?
            ({
                className: styles['uninstall-button'],
                label: applyForAll ? t('ADDON_UNINSTALL_ALL_PROFILES') : t('ADDON_UNINSTALL'),
                props: {
                    onClick: (event) => {
                        if (applyForAll) {
                            core.transport.dispatch({
                                action: 'Ctx',
                                args: {
                                    action: 'UninstallAddonAllProfiles',
                                    args: localAddon
                                }
                            });
                        } else {
                            core.transport.dispatch({
                                action: 'Ctx',
                                args: {
                                    action: 'UninstallAddon',
                                    args: localAddon
                                }
                            });
                        }
                        if (typeof onCloseRequest === 'function') {
                            onCloseRequest({
                                type: 'uninstall',
                                reactEvent: event,
                                nativeEvent: event.nativeEvent
                            });
                        }
                    }
                }
            })
            :
            canInstallAddon ?
                ({
                    className: styles['install-button'],
                    label: applyForAll ? t('ADDON_INSTALL_ALL_PROFILES') : t('ADDON_INSTALL'),
                    props: {
                        disabled: requiresWatchActivityTrust && !watchActivityTrusted,
                        onClick: (event) => {
                            if (requiresWatchActivityTrust && !watchActivityTrusted) {
                                return;
                            }
                            if (applyForAll) {
                                core.transport.dispatch({
                                    action: 'Ctx',
                                    args: {
                                        action: 'InstallAddonAllProfiles',
                                        args: remoteAddon
                                    }
                                });
                            } else {
                                core.transport.dispatch({
                                    action: 'Ctx',
                                    args: {
                                        action: 'InstallAddon',
                                        args: remoteAddon
                                    }
                                });
                            }
                            if (typeof onCloseRequest === 'function') {
                                onCloseRequest({
                                    type: 'install',
                                    reactEvent: event,
                                    nativeEvent: event.nativeEvent
                                });
                            }
                        }
                    }
                })
                :
                null;
        return [cancelButton, configureButton, toggleButton, updateButton].filter(Boolean);
    }, [applyForAll, canInstallAddon, canUpgradeAddon, core, localAddon, onCloseRequest, platform, remoteAddon, requiresWatchActivityTrust, t, transportUrl, watchActivityTrusted]);
    const modalBackground = React.useMemo(() => {
        return addonDetails.remoteAddon?.content.type === 'Ready' ? addonDetails.remoteAddon.content.content.manifest.background : null;
    }, [addonDetails.remoteAddon]);
    return (
        <ModalDialog className={styles['addon-details-modal-container']} title={t('STREMIO_COMMUNITY_ADDON')} checkboxes={[...modalCheckboxes, ...addonCheckboxes]} buttons={modalButtons} background={modalBackground} onCloseRequest={onCloseRequest}>
            {
                addonDetails.selected === null ?
                    <div className={styles['addon-details-message-container']}>
                        {t('ADDON_LOADING_MANIFEST')}
                    </div>
                    :
                    addonDetails.remoteAddon === null || addonDetails.remoteAddon.content.type === 'Loading' ?
                        <div className={styles['addon-details-message-container']}>
                            {t('ADDON_LOADING_MANIFEST_FROM', { origin: addonDetails.selected.transportUrl })}
                        </div>
                        :
                        addonDetails.remoteAddon.content.type === 'Err' && addonDetails.localAddon === null ?
                            <div className={styles['addon-details-message-container']}>
                                {t('ADDON_LOADING_MANIFEST_FAILED', { origin: addonDetails.selected.transportUrl })}
                                <div>{addonDetails.remoteAddon.content.content.message}</div>
                            </div>
                            :
                            <AddonDetailsWithRemoteAndLocalAddon
                                className={styles['addon-details-container']}
                                remoteAddon={addonDetails.remoteAddon}
                                localAddon={addonDetails.localAddon}
                            />
            }
        </ModalDialog>
    );
};

AddonDetailsModal.propTypes = {
    transportUrl: PropTypes.string,
    onCloseRequest: PropTypes.func
};

const AddonDetailsModalFallback = ({ onCloseRequest }) => {
    const { t } = useTranslation();
    return <ModalDialog
        className={styles['addon-details-modal-container']}
        title={t('STREMIO_COMMUNITY_ADDON')}
        onCloseRequest={onCloseRequest}
    >
        <div className={styles['addon-details-message-container']}>
            {t('ADDON_LOADING_MANIFEST')}
        </div>
    </ModalDialog>;
};

AddonDetailsModalFallback.propTypes = AddonDetailsModal.propTypes;

module.exports = withCoreSuspender(AddonDetailsModal, AddonDetailsModalFallback);
