// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactDOM = require('react-dom');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { useTranslation } = require('react-i18next');
const { useCore } = require('stremio/core');
const { usePlatform, useProfile, useToast, useStreamingServer } = require('stremio/common');
const { default: ensureVideoDownloadUrl } = require('stremio/common/ensureVideoDownloadUrl');
const { default: usePlayOnDevice } = require('../usePlayOnDevice');
const Option = require('./Option');
const styles = require('./styles');

const OptionsMenu = React.memo(React.forwardRef(({ className, container, stream, playbackDevices, extraSubtitlesTracks, selectedExtraSubtitlesTrackId, onToggleStatisticsMenu, statisticsOpen }, ref) => {
    const { t } = useTranslation();
    const core = useCore();
    const platform = usePlatform();
    const toast = useToast();
    const profile = useProfile();
    const streamingServer = useStreamingServer();
    const { streamingUrl, playOnDevice } = usePlayOnDevice(stream);
    const ownerWindow = container?.ownerDocument.defaultView ?? window;
    const [downloadUrl, magnetUrl] = React.useMemo(() => {
        return stream !== null ?
            stream.deepLinks &&
            stream.deepLinks.externalPlayer &&
            [
                ensureVideoDownloadUrl(stream.deepLinks.externalPlayer.download, [
                    streamingServer.baseUrl,
                    streamingServer.remoteUrl,
                    streamingServer.selected?.transportUrl,
                ]),
                stream.deepLinks.externalPlayer.magnet,
            ]
            :
            [null, null];
    }, [stream, streamingServer.baseUrl, streamingServer.remoteUrl, streamingServer.selected?.transportUrl]);
    const externalDevices = React.useMemo(() => {
        return playbackDevices.filter(({ type }) => type === 'external');
    }, [playbackDevices]);

    const subtitlesTrackUrl = React.useMemo(() => {
        const track = extraSubtitlesTracks?.find(({ id }) => id === selectedExtraSubtitlesTrackId);
        return track?.fallbackUrl ?? track?.url ?? null;
    }, [extraSubtitlesTracks, selectedExtraSubtitlesTrackId]);

    const onCopyStreamButtonClick = React.useCallback(() => {
        if (streamingUrl || downloadUrl) {
            ownerWindow.navigator.clipboard.writeText(streamingUrl || downloadUrl)
                .then(() => {
                    toast.show({
                        type: 'success',
                        title: 'Copied',
                        message: t('PLAYER_COPY_STREAM_SUCCESS'),
                        timeout: 3000
                    });
                })
                .catch((e) => {
                    console.error(e);
                    toast.show({
                        type: 'error',
                        title: t('ERROR'),
                        message: `${t('PLAYER_COPY_STREAM_ERROR')}: ${streamingUrl || downloadUrl}`,
                        timeout: 3000
                    });
                });
        }
    }, [streamingUrl, downloadUrl, ownerWindow]);

    const onDownloadVideoButtonClick = React.useCallback(() => {
        if (profile.features.downloads && streamingServer.ipcKey !== null) {
            core.transport.dispatch({
                action: 'StreamingServer',
                args: {
                    action: 'AddDownload',
                    args: downloadUrl,
                }
            });
        } else {
            if (downloadUrl) {
                platform.openExternal(downloadUrl);
            }
        }
    }, [downloadUrl, profile.features.downloads, streamingServer.ipcKey]);

    const onCopyMagnetButtonClick = React.useCallback(() => {
        if (magnetUrl) {
            ownerWindow.navigator.clipboard.writeText(magnetUrl)
                .then(() => {
                    toast.show({
                        type: 'success',
                        title: 'Copied',
                        message: t('PLAYER_COPY_MAGNET_LINK_SUCCESS'),
                        timeout: 3000
                    });
                })
                .catch((e) => {
                    console.error(e);
                    toast.show({
                        type: 'error',
                        title: t('Error'),
                        message: `${t('PLAYER_COPY_MAGNET_LINK_ERROR')}: ${magnetUrl}`,
                        timeout: 3000
                    });
                });
        }
    }, [magnetUrl, ownerWindow]);

    const onDownloadSubtitlesClick = React.useCallback(() => {
        subtitlesTrackUrl && platform.openExternal(subtitlesTrackUrl);
    }, [subtitlesTrackUrl]);

    const onMouseDown = React.useCallback((event) => {
        event.nativeEvent.optionsMenuClosePrevented = true;
    }, []);

    const optionsMenu = (
        <div ref={ref} className={classnames(className, styles['options-menu-container'])} onMouseDown={onMouseDown}>
            {onToggleStatisticsMenu &&
                <Option icon={'network'} label={t(statisticsOpen ? 'PLAYER_HIDE_ADVANCED_STATS' : 'PLAYER_ADVANCED_STATS')} onClick={onToggleStatisticsMenu} />
            }
            {
                streamingUrl || downloadUrl ?
                    <Option
                        icon={'link'}
                        label={t('CTX_COPY_STREAM_LINK')}
                        disabled={stream === null}
                        onClick={onCopyStreamButtonClick}
                    />
                    :
                    null
            }
            {
                magnetUrl ?
                    <Option
                        icon={'magnet-link'}
                        label={t('CTX_COPY_MAGNET_LINK')}
                        disabled={stream === null}
                        onClick={onCopyMagnetButtonClick}
                    />
                    :
                    null
            }
            {
                downloadUrl ?
                    <Option
                        icon={'download'}
                        label={t('CTX_DOWNLOAD_VIDEO')}
                        disabled={stream === null}
                        onClick={onDownloadVideoButtonClick}
                    />
                    :
                    null
            }
            {
                subtitlesTrackUrl ?
                    <Option
                        icon={'download'}
                        label={t('CTX_DOWNLOAD_SUBS')}
                        disabled={stream === null}
                        onClick={onDownloadSubtitlesClick}
                    />
                    :
                    null
            }
            {
                streamingUrl && externalDevices.map(({ id, name }) => (
                    <Option
                        key={id}
                        icon={'vlc'}
                        label={t('PLAYER_PLAY_IN', { device: name })}
                        deviceId={id}
                        disabled={stream === null}
                        onClick={playOnDevice}
                    />
                ))
            }
        </div>
    );
    return container ? ReactDOM.createPortal(optionsMenu, container) : optionsMenu;
}));

OptionsMenu.propTypes = {
    className: PropTypes.string,
    container: PropTypes.object,
    stream: PropTypes.object,
    playbackDevices: PropTypes.array,
    extraSubtitlesTracks: PropTypes.array,
    selectedExtraSubtitlesTrackId: PropTypes.string,
    onToggleStatisticsMenu: PropTypes.func,
    statisticsOpen: PropTypes.bool,
};

module.exports = OptionsMenu;
