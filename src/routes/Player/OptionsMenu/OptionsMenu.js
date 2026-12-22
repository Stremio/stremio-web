// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactDOM = require('react-dom');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { useTranslation } = require('react-i18next');
const { usePlatform, useToast, useStreamingServer } = require('stremio/common');
const { default: useOnline } = require('stremio/common/useOnline');
const { default: ensureVideoDownloadUrl } = require('stremio/common/ensureVideoDownloadUrl');
const { default: usePlayOnDevice } = require('../usePlayOnDevice');
const Option = require('./Option');
const { default: DownloadOption } = require('./DownloadOption');
const { default: ChaptersMenu } = require('./ChaptersMenu');
const { default: getPlaybackInfoText } = require('./getPlaybackInfoText');
const styles = require('./styles');

const OptionsMenu = React.memo(React.forwardRef(({ className, container, stream, video, playbackDevices, extraSubtitlesTracks, selectedExtraSubtitlesTrackId, downloadItem, onDownload, onToggleDownload, chapters, playbackTime, onChapterSelected }, ref) => {
    const { t } = useTranslation();
    const platform = usePlatform();
    const toast = useToast();
    const streamingServer = useStreamingServer();
    const online = useOnline();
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
    const localDownload = React.useMemo(() => {
        return typeof stream?.url === 'string' && new URL(stream.url).pathname.endsWith('/downloader/stream');
    }, [stream]);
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
        if (typeof onDownload === 'function') {
            onDownload();
        } else if (downloadUrl) {
            platform.openExternal(downloadUrl);
        }
    }, [downloadUrl, onDownload, platform]);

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

    const onCopyPlaybackInfoButtonClick = React.useCallback(() => {
        ownerWindow.navigator.clipboard.writeText(getPlaybackInfoText(platform, streamingServer, stream, video))
            .then(() => {
                toast.show({
                    type: 'success',
                    title: t('PLAYER_COPY_PLAYBACK_INFO_SUCCESS'),
                    timeout: 3000
                });
            })
            .catch((e) => {
                console.error(e);
                toast.show({
                    type: 'error',
                    title: t('PLAYER_COPY_PLAYBACK_INFO_ERROR'),
                    timeout: 3000
                });
            });
    }, [platform, streamingServer, stream, video, ownerWindow]);

    const onDownloadSubtitlesClick = React.useCallback(() => {
        subtitlesTrackUrl && platform.openExternal(subtitlesTrackUrl);
    }, [subtitlesTrackUrl]);

    const onMouseDown = React.useCallback((event) => {
        event.nativeEvent.optionsMenuClosePrevented = true;
    }, []);

    const optionsMenu = (
        <div ref={ref} className={classnames(className, styles['options-menu-container'])} onMouseDown={onMouseDown}>
            {chapters?.length > 0 && <ChaptersMenu chapters={chapters} playbackTime={playbackTime} onSelect={onChapterSelected} />}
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
                downloadItem || downloadUrl && !localDownload && (online || typeof onDownload !== 'function') ?
                    <DownloadOption
                        item={downloadItem}
                        disabled={stream === null}
                        onDownload={onDownloadVideoButtonClick}
                        onToggle={onToggleDownload}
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
            <Option
                icon={'details'}
                label={t('CTX_COPY_PLAYBACK_INFO')}
                onClick={onCopyPlaybackInfoButtonClick}
            />
        </div>
    );
    return container ? ReactDOM.createPortal(optionsMenu, container) : optionsMenu;
}));

OptionsMenu.propTypes = {
    className: PropTypes.string,
    container: PropTypes.object,
    stream: PropTypes.object,
    video: PropTypes.object,
    playbackDevices: PropTypes.array,
    extraSubtitlesTracks: PropTypes.array,
    selectedExtraSubtitlesTrackId: PropTypes.string,
    downloadItem: PropTypes.object,
    onDownload: PropTypes.func,
    onToggleDownload: PropTypes.func,
    chapters: PropTypes.array,
    playbackTime: PropTypes.number,
    onChapterSelected: PropTypes.func,
};

module.exports = OptionsMenu;
