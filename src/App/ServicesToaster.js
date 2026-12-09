// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const { useCore } = require('stremio/core');
const { useTranslation } = require('react-i18next');
const { useToast, useFileDrop } = require('stremio/common');
const { IMPORT_ROUTE } = require('stremio/routes/Settings/ManageProfiles/ImportAccount/importRoute');

const ServicesToaster = ({ onProfileSwitched } = {}) => {
    const { t } = useTranslation();
    const core = useCore();
    const toast = useToast();
    const filedrop = useFileDrop();

    React.useEffect(() => {
        const onCoreEvent = (name, data) => {
            switch (name) {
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
            if (source.event === 'UserPulledFromAPI' && source.args.uid === null) return;
            if (source.event === 'LibrarySyncWithAPIPlanned' && source.args.uid === null) return;
            if (error.type === 'Other' && error.code === 3 && source.event === 'AddonInstalled' && source.args.transport_url.startsWith('https://www.strem.io/trakt/addon')) return;

            toast.show({
                type: 'error',
                title: source.event === 'DownloadAdded' ? t('DOWNLOADER_DOWNLOAD_FAILED') : source.event,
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
