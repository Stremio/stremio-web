// Copyright (C) 2017-2026 Smart code 203358507

const React = require('react');
const { useParams } = require('react-router');
const { useSearchParams } = require('react-router-dom');
const classnames = require('classnames');
const { useTranslation } = require('react-i18next');
const { default: useRouteFocused, useRouteActive } = require('stremio/common/useRouteFocused');
const { default: useDownloads } = require('stremio/common/useDownloads');
const { useProfile, useFullscreen, useToast, useStreamingServer, withCoreSuspender, usePlatform } = require('stremio/common');
const { useGoBack } = require('stremio-router');
const { Button, ContextMenu } = require('stremio/components');
const { default: PlayerNavBar } = require('stremio/components/FloatingNavBar/PlayerNavBar');
const { default: Buffering } = require('./Buffering');
const Error = require('./Error');
const { default: ControlBar, NavActions } = require('./ControlBar');
const { default: Tooltip } = require('./ControlBar/Tooltip');
const { default: formatTime } = require('./ControlBar/SeekBar/formatTime');
const { default: useControls } = require('./useControls');
const { default: useShortcuts } = require('./useShortcuts');
const { default: useTouchGestures } = require('./useTouchGestures');
const { default: OSD } = require('./OSD');
const { default: Prompts } = require('./Prompts');
const { default: Panel } = require('./Panel');
const { default: usePanels } = require('./usePanels');
const StatisticsMenu = require('./StatisticsMenu');
const OptionsMenu = require('./OptionsMenu');
const { default: CastDevicesMenu } = require('./CastDevicesMenu');
const SubtitlesMenu = require('./SubtitlesMenu');
const { default: LiveSyncSubtitlesModal } = require('./SubtitlesMenu/LiveSync/LiveSync');
const { default: AudioMenu } = require('./AudioMenu');
const SpeedMenu = require('./SpeedMenu');
const { default: SideDrawer } = require('./SideDrawer');
const { default: usePlayer } = require('./usePlayer');
const { default: usePlayerSettings } = require('./usePlayerSettings');
const { default: usePlayback } = require('./usePlayback');
const { default: useNextVideo } = require('./useNextVideo');
const { default: useCast } = require('./useCast');
const { default: useDiscordActivity } = require('./useDiscordActivity');
const { default: useSeek } = require('./useSeek');
const { default: usePlayerLandscapeLock } = require('./usePlayerLandscapeLock');
const { default: usePlaybackSpeedHold } = require('./usePlaybackSpeedHold');
const { default: useStatistics } = require('./useStatistics');
const { default: useVideo } = require('./useVideo');
const { default: useAudio } = require('./useAudio');
const { default: useSubtitles } = require('./useSubtitles');
const styles = require('./styles');
const Video = require('./Video');
const videoStyles = require('./Video/styles');
const { default: PictureInPictureWindow } = require('./PictureInPictureWindow');
const { default: usePictureInPicture } = require('./usePictureInPicture');
const { default: useMediaSession } = require('./useMediaSession');
const { default: useAudioDelay } = require('./useAudioDelay');

const VIDEO_SCALES = ['contain', 'cover', 'fill'];

const SUBTITLES = { id: 'subtitles', view: 'tracks' };

const Player = () => {
    const { stream, streamTransportUrl, metaTransportUrl, type, id, videoId } = useParams();
    const urlParams = React.useMemo(() => ({
        stream,
        streamTransportUrl,
        metaTransportUrl,
        type,
        id,
        videoId
    }), [stream, streamTransportUrl, metaTransportUrl, type, id, videoId]);
    const [queryParams] = useSearchParams();
    const goBack = useGoBack();
    const { t } = useTranslation();
    const forceTranscoding = React.useMemo(() => {
        return queryParams.has('forceTranscoding');
    }, [queryParams]);
    const profile = useProfile();
    usePlayerLandscapeLock(profile.settings.playerLandscapeLock);
    const controller = usePlayer(urlParams);
    const { player, streamStateChanged, syncSubtitles } = controller;
    const { settings, updateSettings } = usePlayerSettings();
    const streamingServer = useStreamingServer();
    const isTorrent = typeof player.selected?.stream.infoHash === 'string' ||
        player.selected?.stream.url?.startsWith('magnet:') === true;
    const streamingServerOffline = streamingServer.settings?.type === 'Err';
    const video = useVideo();
    const { containerRef, setPlaybackSpeed, setVideoScale } = video;
    const videoLoading = video.state.buffering || !video.state.loaded;
    const loadingStatisticsEnabled = settings.playerLoadingStatistics === true;
    const platform = usePlatform();
    const toast = useToast();

    const playerRef = React.useRef(null);
    const bufferingRef = React.useRef();
    const errorRef = React.useRef();

    const [fullscreen, , , toggleFullscreen, , setVideoElement] = useFullscreen();
    React.useEffect(() => {
        const el = containerRef.current?.querySelector('video');
        setVideoElement(el || null);
        return () => setVideoElement(null);
    }, [video.state.manifest, containerRef, setVideoElement]);

    const [error, setError] = React.useState(null);
    const onWindowOpenedRef = React.useRef(null);
    const onWindowOpened = React.useCallback(() => onWindowOpenedRef.current?.(), []);
    const pip = usePictureInPicture({ video, shell: platform.shell, error, onWindowOpened });
    const mainFocused = useRouteFocused();
    const routeActive = useRouteActive();
    const routeFocused = mainFocused || (routeActive && pip.focused);
    const panels = usePanels({ playerRef, pipWindow: pip.window, player, state: video.state, hasPremium: profile.hasPremium });
    const { panel, panelRef, surfaceMode, openPanel, closePanel, onSheetExited, dismissedPointer } = panels;
    React.useLayoutEffect(() => {
        onWindowOpenedRef.current = closePanel;
    }, [closePanel]);

    const [contextMenuOpen, setContextMenuOpen] = React.useState(false);
    const menusOpen = panel !== null || contextMenuOpen;
    const shortcutsEnabled = routeFocused && !menusOpen;
    const raised = panel !== null && surfaceMode === 'sheet';
    const shifted = panel !== null && surfaceMode === 'side';
    const onSheetHeightChange = React.useCallback((height) => {
        playerRef.current?.style.setProperty('--sheet-height', height + 'px');
    }, []);

    const metaItemContent = player.metaItem !== null && player.metaItem.type === 'Ready' ? player.metaItem.content : null;

    const isEpg = (player.live ?? null) !== null;
    const episode = metaItemContent?.videos.find((item) => item.id === videoId);
    let subtitle = player.live?.currentProgram?.title;
    if (!isEpg && player.seriesInfo) {
        const { season, episode: number } = player.seriesInfo;
        subtitle = [`S${season}E${number}`, episode?.title].filter(Boolean).join(' · ');
    }
    const seek = useSeek(video, controller.seek, isEpg);
    const { seeking, seekingRef, cancelKeyboardSeek } = seek;

    const cast = useCast(player, video, streamingServer, panel?.id === 'cast');
    const { casting, playbackDevices, castDevices, castDevicesLoading, playingOnExternalDevice, castToDevice, stopBeforeLocalPlay } = cast;
    const downloads = useDownloads(true);
    const { add: addDownload, canAdd: canAddDownload, itemsByVideoId, toggle: toggleDownload } = downloads;
    const downloadItem = player.selected?.streamRequest?.path ? itemsByVideoId.get(player.selected.streamRequest.path.id) ?? null : null;
    const onDownload = React.useCallback(() => {
        if (player.selected?.streamRequest && player.selected?.metaRequest) {
            addDownload(player.selected.stream, player.selected.streamRequest, player.selected.metaRequest);
        }
    }, [player.selected, addDownload]);
    const statisticsInterval = videoLoading ? 1000 : (panel?.id === 'more' ? 2000 : null);
    const statistics = useStatistics(player, streamingServer, error ? null : statisticsInterval);
    const statisticsMenuAvailable = statistics.available;

    const { selectTrack: onAudioTrackSelected, pendingAudioTrackId } = useAudio({
        player,
        video,
        settings,
        streamStateChanged,
    });
    const { audioOutput, audioDelay, changeDelay: onAudioDelayChanged } = useAudioDelay({
        video,
        settings,
        updateSettings,
    });

    const {
        streamSubtitles,
        allSubtitleTracks,
        extraSubtitleTracks,
        selectedExtraSubtitleTrackId,
        subtitlesMenuProps,
        liveSyncMenuProps,
        subtitlesLoading,
    } = useSubtitles({
        player,
        video,
        settings,
        addons: profile.addons,
        hasPremium: profile.hasPremium,
        streamStateChanged,
        syncSubtitles,
        shortcutsEnabled,
    });

    const onNextVideoRequested = useNextVideo({
        ...controller,
        events: video.events,
        downloads,
        id,
        bingeWatching: settings.bingeWatching,
        cancelKeyboardSeek,
    });

    usePlayback({
        ...controller,
        video,
        settings,
        streamingServer,
        forceTranscoding,
        casting,
        playingOnExternalDevice,
        streamSubtitles,
        seeking,
        seekingRef,
        setError,
    });
    useDiscordActivity(player, video, streamingServer.selected?.transportUrl);

    const onCastDeviceSelected = (deviceId) => {
        castToDevice(deviceId);
        closePanel();
    };

    const hold = usePlaybackSpeedHold(shortcutsEnabled, video.state.stream, video.state.playbackSpeed, setPlaybackSpeed);
    const controls = useControls({
        playerRef, video, pipWindow: pip.window, surfaceMode, menusOpen, raised, casting,
        seeking: seek.keyboardSeekTime !== null || (seek.seekPending && video.state.buffering),
    });
    const { controlBarRef, onBarPointerDown, overlayHidden } = controls;
    const { setPaused } = video;
    const onPlayRequested = React.useCallback(() => {
        cancelKeyboardSeek();
        if (stopBeforeLocalPlay()) return;
        playingOnExternalDevice.current = false;
        setPaused(false);
    }, [cancelKeyboardSeek, playingOnExternalDevice, setPaused, stopBeforeLocalPlay]);
    const onPauseRequested = React.useCallback(() => setPaused(true), [setPaused]);
    const togglePlayback = () => {
        if (video.state.paused === null) return;
        if (video.state.paused) onPlayRequested();
        else onPauseRequested();
    };

    const onPlaybackSpeedChanged = React.useCallback((speed) => {
        setPlaybackSpeed(speed);
        streamStateChanged({ playbackSpeed: speed });
    }, [setPlaybackSpeed, streamStateChanged]);

    const onVideoScaleChanged = React.useCallback(() => {
        const currentScale = video.state.videoScale || 'contain';
        const currentIndex = VIDEO_SCALES.indexOf(currentScale);
        const nextScale = VIDEO_SCALES[(currentIndex + 1) % VIDEO_SCALES.length];
        setVideoScale(nextScale);
        streamStateChanged({ videoScale: nextScale });
    }, [video.state.videoScale, setVideoScale, streamStateChanged]);

    const gestures = useTouchGestures({
        video, seek, hold, mobile: surfaceMode !== 'desktop', enabled: shortcutsEnabled, dismissedPointer,
        toggleControls: controls.toggle, togglePlayback, toggleFullscreen,
    });
    useShortcuts({
        playerRef, settings, player, video, seek, panels, hold, pipWindow: pip.window,
        focused: routeFocused, enabled: shortcutsEnabled, hasSubtitles: allSubtitleTracks.length > 0,
        statisticsAvailable: statisticsMenuAvailable, wake: controls.wake, goBack, togglePlayback,
        onNext: onNextVideoRequested, onSpeed: onPlaybackSpeedChanged, onScale: onVideoScaleChanged,
    });

    React.useEffect(() => {
        const toastFilter = (item) => item?.dataset?.type === 'CoreEvent';
        toast.addFilter(toastFilter);
        return () => toast.removeFilter(toastFilter);
    }, [toast]);

    useMediaSession(video.state, player, fullscreen, onPlayRequested, onPauseRequested, onNextVideoRequested);

    React.useEffect(() => {
        const onMediaKey = (action) => {
            switch (action) {
                case 'play-pause':
                    if (video.state.paused !== null) {
                        video.state.paused ? onPlayRequested() : onPauseRequested();
                    }
                    break;
                case 'play':
                    onPlayRequested();
                    break;
                case 'pause':
                    onPauseRequested();
                    break;
                case 'next-track':
                    onNextVideoRequested();
                    break;
            }
        };
        platform.shell.on('media-key', onMediaKey);
        return () => platform.shell.off('media-key', onMediaKey);
    }, [platform.shell, video.state.paused, onPlayRequested, onPauseRequested, onNextVideoRequested]);

    const playerClassName = classnames(styles['player-container'], styles[surfaceMode], {
        [styles['overlayHidden']]: overlayHidden,
        [styles['drawer']]: panel?.id === 'drawer',
        [styles['night']]: settings.interfaceTheme === 'night',
        [styles['menuing']]: contextMenuOpen,
        [styles['tapping']]: gestures.tap !== null,
    });
    const options = (
        <OptionsMenu
            ownerWindow={pip.window ?? window}
            stream={player.selected?.stream ?? null}
            video={video}
            playbackDevices={playbackDevices}
            extraSubtitlesTracks={extraSubtitleTracks}
            selectedExtraSubtitlesTrackId={selectedExtraSubtitleTrackId}
            downloadItem={downloadItem}
            onDownload={canAddDownload && player.selected?.streamRequest && player.selected?.metaRequest ? onDownload : null}
            onToggleDownload={toggleDownload}
        />
    );
    const closeFromButton = (event) => closePanel(event?.detail === 0);
    const renderPanel = () => {
        switch (panel?.id) {
            case 'subtitles': {
                if (panel.view === 'liveSync') {
                    return <LiveSyncSubtitlesModal {...liveSyncMenuProps} onClose={() => openPanel(SUBTITLES)} />;
                }
                const layout = surfaceMode === 'side' ? 'panel' : surfaceMode;
                return (
                    <SubtitlesMenu
                        {...subtitlesMenuProps}
                        layout={layout === 'desktop' ? null : layout}
                        onClose={closeFromButton}
                        onContextMenuChange={setContextMenuOpen}
                        onOpenLiveSync={() => openPanel({ id: 'subtitles', view: 'liveSync' })}
                    />
                );
            }
            case 'audio':
                return (
                    <AudioMenu
                        audioTracks={video.state.audioTracks}
                        selectedAudioTrackId={video.state.selectedAudioTrackId}
                        pendingAudioTrackId={pendingAudioTrackId}
                        onAudioTrackSelected={onAudioTrackSelected}
                        audioOutput={audioOutput}
                        audioDelay={audioDelay}
                        onAudioDelayChanged={onAudioDelayChanged}
                    />
                );
            case 'speed':
                return <SpeedMenu playbackSpeed={video.state.playbackSpeed} onPlaybackSpeedChanged={onPlaybackSpeedChanged} />;
            case 'cast':
                return <CastDevicesMenu devices={castDevices} loading={castDevicesLoading} onDeviceSelected={onCastDeviceSelected} />;
            case 'drawer':
                if (panel.tab === 'chapters') {
                    return video.state.chapters.map(({ time, title }, index) => (
                        <Button key={time} className={styles['chapter']} role={'button'} onClick={() => {
                            seek.commitSeek(time);
                            closePanel();
                        }}>
                            {formatTime(time)} {title ?? t('PLAYER_CHAPTER').replace('%s', String(index + 1))}
                        </Button>
                    ));
                }
                return (
                    <SideDrawer
                        metaItem={metaItemContent}
                        seriesInfo={player.seriesInfo}
                        isEpg={isEpg}
                        closeSideDrawer={closeFromButton}
                        selected={player.selected?.streamRequest?.path?.id}
                    />
                );
            case 'more':
                return panel.statsExpanded ? <StatisticsMenu {...statistics} /> : options;
            default:
                return null;
        }
    };
    const panelLabels = {
        subtitles: t('SUBTITLES'),
        speed: t('PLAYBACK_SPEED'),
        audio: t('AUDIO_TRACKS'),
        cast: t('MOBILE_CAST_TO'),
        drawer: panel?.tab === 'chapters' ? t('PLAYER_CHAPTERS') : metaItemContent?.name,
        more: panel?.statsExpanded ? t('PLAYER_STATISTICS') : t('MORE'),
    };
    const variants = { subtitles: 'wide', drawer: 'drawer' };

    return (
        <div ref={playerRef} className={playerClassName}>
            <Video
                ref={containerRef}
                className={classnames(styles['layer'], styles['video-layer'], { [styles['raised']]: raised, [styles['shifted']]: shifted })}
                {...gestures.stage}
            />
            {
                !video.state.loaded ?
                    <div className={classnames(styles['layer'], styles['background-layer'])}>
                        <img className={styles['image']} src={metaItemContent?.background} />
                    </div>
                    :
                    null
            }
            {
                videoLoading && !error ?
                    <Buffering
                        ref={bufferingRef}
                        className={classnames(styles['layer'], styles['buffering-layer'])}
                        logo={metaItemContent?.logo}
                        progress={statistics.progress}
                        statistics={loadingStatisticsEnabled && statisticsMenuAvailable && statistics.infoHash !== null ? statistics : null}
                    />
                    :
                    null
            }
            {
                error !== null ?
                    <Error
                        ref={errorRef}
                        className={classnames(styles['layer'], styles['error-layer'])}
                        stream={video.state.stream}
                        {...error}
                        message={isTorrent && streamingServerOffline
                            ? t('SETTINGS_SERVER_UNAVAILABLE')
                            : t('PLAYER_VIDEO_ERROR_' + error.code, { defaultValue: error.message })}
                    />
                    :
                    null
            }
            <div className={styles['scrim']} />
            <ContextMenu
                on={pip.window === null ? [containerRef, bufferingRef, errorRef] : [bufferingRef, errorRef]}
                onOpenChange={setContextMenuOpen}
                autoClose
            >
                {options}
            </ContextMenu>
            <PlayerNavBar
                className={styles['nav-bar-layer']}
                title={metaItemContent?.name || player.title || ''}
                subtitle={subtitle}
                hdrInfo={video.state.hdrInfo}
                showClock={settings.showClockInPlayer}
                onBack={goBack}
                onPointerDown={onBarPointerDown}
                actions={<NavActions panels={panels} cast={cast} pip={pip} />}
                tooltip={(text, align) => <Tooltip placement={'bottom'} align={align}>{text}</Tooltip>}
            />
            {
                pip.window !== null ?
                    <PictureInPictureWindow
                        className={playerClassName}
                        videoClassName={classnames(styles['layer'], videoStyles['video-container'])}
                        pictureInPictureWindow={pip.window}
                        videoRef={containerRef}
                        onVideoClick={gestures.stage.onClick}
                    />
                    :
                    null
            }
            <ControlBar
                key={pip.window === null ? 'page' : 'picture-in-picture'}
                ref={controlBarRef}
                player={player}
                video={video}
                seek={seek}
                panels={panels}
                cast={cast}
                pip={pip}
                menusHidden={pip.window !== null}
                subtitlesLoading={subtitlesLoading}
                onPlay={onPlayRequested}
                onPause={onPauseRequested}
                onNext={onNextVideoRequested}
                onSkip={gestures.skip}
                onPointerDown={onBarPointerDown}
            />
            <OSD state={video.state} boost={platform.shell.active} tap={gestures.tap} onTapEnd={gestures.clearTap} hidden={contextMenuOpen || panel?.id === 'subtitles' || panel?.id === 'speed'} />
            <Prompts player={player} settings={settings} video={video} surfaceMode={surfaceMode}
                hidden={menusOpen || pip.window !== null} onNext={onNextVideoRequested} onSeek={seek.commitSeek} />
            <Panel
                open={panel !== null}
                surfaceMode={surfaceMode}
                panelRef={panelRef}
                variant={variants[panel?.id]}
                title={panel?.id === 'subtitles' && panel.view === 'tracks' ? panelLabels.subtitles : undefined}
                ariaLabel={panelLabels[panel?.id]}
                container={pip.window?.document.body}
                onClose={closePanel}
                onExited={onSheetExited}
                onSheetHeightChange={onSheetHeightChange}
            >
                {renderPanel()}
            </Panel>
        </div>
    );
};

const PlayerFallback = () => (
    <div className={classnames(styles['player-container'])} />
);

module.exports = withCoreSuspender(Player, PlayerFallback);
