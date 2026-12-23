// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const { useCore } = require('stremio/core');
const { useTranslation } = require('react-i18next');
const { useToast, useFileDrop } = require('stremio/common');
const { IMPORT_ROUTE } = require('stremio/routes/Settings/ManageProfiles/ImportAccount/importRoute');

const BACKGROUND_SYNC_EVENTS = [
    'UserPulledFromAPI',
    'AddonsPulledFromAPI',
    'LibrarySyncWithAPIPlanned',
    'LibraryItemsPushedToAPI',
    'LibraryItemsPulledFromAPI',
];

const ServicesToaster = ({ onProfileSwitched } = {}) => {
    const { t } = useTranslation();
    const core = useCore();
    const toast = useToast();
    const filedrop = useFileDrop();

    React.useEffect(() => {
        const onCoreEvent = (name, data) => {
            switch (name) {
                case 'AddonInstalled': {
                    if (data?.transport_url?.startsWith('https://www.strem.io/trakt/addon')) break;
                    toast.show({
                        type: 'success',
                        title: t('ADDON_INSTALLED_MSG'),
                        timeout: 4000
                    });
                    break;
                }
                case 'AddonUpgraded': {
                    toast.show({
                        type: 'success',
                        title: t('ADDON_UPGRADED_MSG'),
                        timeout: 4000
                    });
                    break;
                }
                case 'TorrentParsed': {
                    toast.show({
                        type: 'success',
                        title: 'Torrent file parsed',
                        timeout: 4000
                    });
                    break;
                }
                case 'MagnetParsed': {
                    toast.show({
                        type: 'info',
                        title: 'Magnet link parsed',
                        timeout: 4000
                    });
                    break;
                }
                case 'DownloadAdded': {
                    toast.show({
                        type: 'success',
                        title: t('DOWNLOADER_DOWNLOAD_STARTED'),
                        timeout: 4000
                    });
                    break;
                }
                case 'DownloadSeasonAdded': {
                    const { download_ids: ids, skipped } = data;
                    if (ids.length > 0) {
                        toast.show({
                            type: 'success',
                            title: t('DOWNLOADS_SEASON_ADDED', { count: ids.length }),
                            message: skipped > 0 ? t('DOWNLOADS_SEASON_SKIPPED', { count: skipped }) : undefined,
                            timeout: 10000,
                            action: {
                                label: t('UNDO'),
                                onClick: () => ids.forEach((id) => core.transport.dispatch({
                                    action: 'Ctx',
                                    args: { action: 'Downloads', args: { action: 'Remove', args: id } },
                                })),
                            },
                        });
                    } else {
                        toast.show({
                            type: 'info',
                            title: t(skipped > 0 ? 'DOWNLOADS_SEASON_NO_SOURCE' : 'DOWNLOADS_SEASON_NOTHING'),
                            timeout: 4000
                        });
                    }
                    break;
                }
                case 'DownloadOpened': {
                    toast.show({
                        type: 'success',
                        title: 'Download opened',
                        timeout: 4000
                    });
                    break;
                }
                case 'PlayingOnDevice': {
                    toast.show({
                        type: 'success',
                        title: `Stream opened in ${data.device}`,
                        timeout: 4000
                    });
                    break;
                }
                case 'AccountImported': {
                    if (!IMPORT_ROUTE.test(window.location.hash)) {
                        toast.show({
                            type: 'success',
                            title: t('SETTINGS_IMPORT_ACCOUNT_TOAST', data.imported),
                            timeout: 4000
                        });
                    }
                    break;
                }
                case 'ProfileSwitched': {
                    if (onProfileSwitched) {
                        onProfileSwitched(data?.uid);
                    } else {
                        window.location.replace('#/');
                    }
                    break;
                }
            }
        };
        const onCoreError = (source, error) => {
            if (!navigator.onLine && error.type === 'Env' && BACKGROUND_SYNC_EVENTS.includes(source.event)) return;
            if (source.event === 'UserPulledFromAPI' && source.args.uid === null) return;
            if (source.event === 'LibrarySyncWithAPIPlanned' && source.args.uid === null) return;
            if (error.type === 'Other' && error.code === 3 && source.event === 'AddonInstalled' && source.args.transport_url.startsWith('https://www.strem.io/trakt/addon')) return;

            const title = ['DownloadAdded', 'DownloadSeasonAdded'].includes(source.event) ?
                t('DOWNLOADER_DOWNLOAD_FAILED')
                :
                source.event === 'DownloadRemoved' ?
                    t('DOWNLOADS_REMOVE')
                    :
                    source.event;
            toast.show({
                type: 'error',
                title,
                message: error.message,
                timeout: 4000,
                dataset: {
                    type: 'CoreEvent'
                }
            });
        };
        const onFileDrop = (file, buffer, supported) => {
            if (!supported) {
                toast.show({
                    type: 'error',
                    title: 'Unsupported file',
                    message: file.name,
                    timeout: 4000
                });
            }
        };
        core.on('event', onCoreEvent);
        core.on('error', onCoreError);
        filedrop.on('*', onFileDrop);
        return () => {
            core.off('event', onCoreEvent);
            core.off('error', onCoreError);
            filedrop.off('*', onFileDrop);
        };
    }, [core, filedrop, onProfileSwitched, toast, t]);
    return null;
};

module.exports = ServicesToaster;

ServicesToaster.propTypes = {
    onProfileSwitched: PropTypes.func,
};
