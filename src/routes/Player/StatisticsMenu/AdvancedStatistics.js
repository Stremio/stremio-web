// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const { useTranslation } = require('react-i18next');
const classNames = require('classnames');
const PropTypes = require('prop-types');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Button, BottomSheet } = require('stremio/components');
const { languages, useMediaQuery } = require('stremio/common');
const styles = require('./AdvancedStatistics.less');
const stopPropagation = (event) => event.stopPropagation();
const trackLanguage = (track) => {
    if (!track?.lang) return null;
    return languages.find(track.lang)?.label ?? (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(track.lang) ? track.lang : null);
};

const sampleVideo = (container) => {
    const video = container?.querySelector('video');
    if (!video) return null;

    const quality = video.getVideoPlaybackQuality?.();
    const ranges = video.buffered;
    let bufferAhead = video.readyState >= 1 ? 0 : null;
    for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) <= video.currentTime && video.currentTime < ranges.end(i)) {
            bufferAhead = ranges.end(i) - video.currentTime;
            break;
        }
    }
    return {
        resolution: video.videoWidth > 0 ? `${video.videoWidth} × ${video.videoHeight}` : null,
        viewport: video.clientWidth > 0 ? `${video.clientWidth} × ${video.clientHeight} px` : null,
        dropped: quality?.droppedVideoFrames ?? video.webkitDroppedFrameCount,
        total: quality?.totalVideoFrames ?? video.webkitDecodedFrameCount,
        bufferAhead,
        ranges: video.readyState >= 1 ? ranges.length : null
    };
};

const copyText = async (text, container) => {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const focused = document.activeElement;
    const input = document.createElement('textarea');
    input.value = text;
    input.readOnly = true;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    container.appendChild(input);
    try {
        input.select();
        if (!document.execCommand('copy')) throw new Error('Clipboard unavailable');
    } finally {
        input.remove();
        focused?.focus({ preventScroll: true });
    }
};

const StatisticsContent = ({ className, videoContainerRef, videoState, failed, torrent, onClose }) => {
    const { t, i18n } = useTranslation();
    const panel = React.useRef(null);
    const [sample, setSample] = React.useState(null);
    const [copyFeedback, setCopyFeedback] = React.useState(null);
    const formatter = React.useMemo(() => new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 }), [i18n.language]);
    const title = t('PLAYER_ADVANCED_STATS');

    React.useEffect(() => {
        const update = () => {
            if (!document.hidden) setSample(sampleVideo(videoContainerRef.current));
        };
        update();
        const interval = window.setInterval(update, 1000);
        return () => window.clearInterval(interval);
    }, [videoContainerRef, videoState.stream]);

    React.useEffect(() => {
        if (copyFeedback === null) return;
        const timeout = window.setTimeout(() => setCopyFeedback(null), 2500);
        return () => window.clearTimeout(timeout);
    }, [copyFeedback]);

    const details = videoState.playbackDetails;
    const transport = { 'hls-js': 'HLS · hls.js', 'hls-native': t('PLAYER_STATS_NATIVE_HLS'), direct: t('PLAYER_STATS_DIRECT') }[details?.transport];
    const source = videoState.videoParams?.source;
    const audioTracks = videoState.audioTracks ?? [];
    const audioId = videoState.manifest?.props.includes('confirmedAudioTrackId') ? videoState.confirmedAudioTrackId : videoState.selectedAudioTrackId;
    const audioIndex = audioTracks.findIndex(({ id }) => id === audioId);
    const audioPosition = audioIndex >= 0 && audioTracks.length > 1 ? `${audioIndex + 1} / ${audioTracks.length}` : null;
    const subtitles = videoState.subtitlesTracks?.find(({ id }) => id === videoState.selectedSubtitlesTrackId) ??
        videoState.extraSubtitlesTracks?.find(({ id }) => id === videoState.selectedExtraSubtitlesTrackId);
    const status = failed ? t('ERROR') : videoState.seeking ? t('PLAYER_SEEKING') :
        !videoState.loaded || videoState.buffering && !videoState.paused ? t('PLAYER_BUFFERING') :
            t(videoState.paused ? 'PLAYER_STATS_PAUSED' : 'PLAYER_STATS_PLAYING');
    const frames = Number.isFinite(sample?.dropped) && Number.isFinite(sample?.total) ?
        `${formatter.format(sample.dropped)} / ${formatter.format(sample.total)}` : null;
    const rows = [
        ['playback', 'PLAYER_STATS_PLAYBACK', status],
        ['engine', 'PLAYER_STATS_HOST', videoState.manifest?.name?.replace(/With(?=[A-Z])/g, ' · ')],
        ['delivery', 'PLAYER_STATS_TRANSPORT', [transport, details?.transport === 'direct' ? details.contentType : null].filter(Boolean).join(' · ')],
        ['resolution', 'PLAYER_STATS_RENDERED', sample?.resolution],
        ['viewport', 'PLAYER_STATS_VIEWPORT', sample?.viewport],
        ['codecs', 'PLAYER_STATS_CODECS', details?.codecs && Object.values(details.codecs).join(' / ')],
        ['source', 'PLAYER_STATS_SOURCE', source && [source.container, source.videoCodec, ...(source.audioCodecs ?? [])].filter(Boolean).join(' · ')],
        ['fps', 'PLAYER_STATS_FPS', videoState.videoParams?.fpsMilli > 0 ? `${formatter.format(videoState.videoParams.fpsMilli / 1000)} fps` : null],
        ['audio', 'PLAYER_STATS_AUDIO_TRACK', [trackLanguage(audioTracks[audioIndex]), audioPosition, videoState.muted && t('PLAYER_STATS_MUTED')].filter(Boolean).join(' · ')],
        ['subtitles', 'PLAYER_STATS_SUBTITLES', trackLanguage(subtitles)],
        ['frames', 'PLAYER_STATS_DROPPED', frames],
        ['buffer', 'PLAYER_STATS_BUFFER', Number.isFinite(sample?.bufferAhead) ? `${formatter.format(sample.bufferAhead)} s` : null],
        ['ranges', 'PLAYER_STATS_RANGE', sample?.ranges],
        ['rate', 'PLAYER_STATS_RATE', Number.isFinite(videoState.playbackSpeed) ? `${formatter.format(videoState.playbackSpeed)}×` : null],
        ['peers', 'PLAYER_PEERS', torrent.available ? torrent.peers : null],
        ['download', 'PLAYER_STATS_DOWNLOAD', torrent.available ? `${formatter.format(torrent.speed)} ${t('MB_S')}` : null],
        ['completed', 'PLAYER_COMPLETED', torrent.completed === null ? null : `${formatter.format(Math.min(torrent.completed, 100))} %`]
    ].filter(([, , value]) => value !== null && value !== undefined && value !== '');

    const copy = async (text, success, error) => {
        try {
            await copyText(text, panel.current);
            setCopyFeedback(success);
        } catch {
            setCopyFeedback(error);
        }
    };
    const onCopy = () => {
        const report = rows.map(([, label, value]) => `${t(label)}: ${value}`).join('\n');
        return copy(report, 'PLAYER_STATS_COPIED', 'PLAYER_STATS_COPY_FAILED');
    };

    return (
        <section ref={panel} className={classNames(className, styles['statistics-menu-container'])} aria-label={title} onMouseDown={stopPropagation} onWheel={stopPropagation}>
            <header className={styles['header']}>
                <h2 className={styles['title']}>{title}</h2>
                <Button className={styles['button']} role={'button'} activateOnSpace title={t('BUTTON_CLOSE')} aria-label={t('BUTTON_CLOSE')} onClick={onClose}>
                    <Icon className={styles['close-icon']} name={'close'} />
                </Button>
            </header>
            <dl className={styles['stats']} tabIndex={0}>
                {rows.map(([id, label, value]) => (
                    <div className={styles['stat']} key={id} data-stat={id}>
                        <dt>{t(label)}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
                {torrent.infoHash &&
                    <div className={styles['stat']}>
                        <dt>{t('PLAYER_INFO_HASH')}</dt>
                        <dd>
                            <Button className={styles['hash']} role={'button'} activateOnSpace title={t('COPY')} onClick={() => copy(torrent.infoHash, 'PLAYER_COPY_INFO_HASH_SUCCESS', 'PLAYER_COPY_INFO_HASH_ERROR')}>
                                {torrent.infoHash}
                            </Button>
                        </dd>
                    </div>
                }
            </dl>
            <footer className={styles['footer']}>
                <Button className={styles['button']} role={'button'} activateOnSpace onClick={onCopy}>
                    <span aria-live={'polite'}>{t(copyFeedback ?? 'PLAYER_STATS_COPY')}</span>
                </Button>
            </footer>
        </section>
    );
};

StatisticsContent.propTypes = {
    className: PropTypes.string,
    videoContainerRef: PropTypes.shape({ current: PropTypes.object }).isRequired,
    videoState: PropTypes.object.isRequired,
    failed: PropTypes.bool.isRequired,
    torrent: PropTypes.shape({
        available: PropTypes.bool,
        infoHash: PropTypes.string,
        peers: PropTypes.number,
        speed: PropTypes.number,
        completed: PropTypes.number,
    }).isRequired,
    onClose: PropTypes.func.isRequired,
};

const AdvancedStatistics = ({ show, sheetQuery, ...props }) => {
    const sheet = useMediaQuery(sheetQuery);
    const { t } = useTranslation();

    if (!sheet) {
        return show && <StatisticsContent className={styles['floating']} {...props} />;
    }

    return (
        <BottomSheet
            className={styles['statistics-sheet']}
            ariaLabel={t('PLAYER_ADVANCED_STATS')}
            show={show}
            onCloseRequest={props.onClose}
            closeOnContentClick={false}
            closeOnOrientationChange={false}
        >
            <StatisticsContent {...props} />
        </BottomSheet>
    );
};

AdvancedStatistics.propTypes = {
    ...StatisticsContent.propTypes,
    show: PropTypes.bool.isRequired,
    sheetQuery: PropTypes.string.isRequired,
};

module.exports = AdvancedStatistics;
