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
const { ContextMenu } = require('stremio/components');
const { default: PlayerNavBar } = require('stremio/components/FloatingNavBar/PlayerNavBar');
const { default: Buffering } = require('./Buffering');
const { default: Error } = require('./Error');
const { default: CastOverlay } = require('./CastOverlay');
const { default: PipOverlay } = require('./PipOverlay');
const { default: ControlBar, NavActions } = require('./ControlBar');
const { default: Tooltip } = require('./ControlBar/Tooltip');
const { default: useControls } = require('./useControls');
const { default: useShortcuts } = require('./useShortcuts');
const { default: useTouchGestures } = require('./useTouchGestures');
const { default: OSD } = require('./OSD');
const { default: Prompts } = require('./Prompts');
const { default: Panel } = require('./Panel');
const { default: usePanels } = require('./usePanels');
const { default: More, Actions } = require('./More');
const { default: Cast } = require('./Cast');
const { default: Speed } = require('./Speed');
const { default: Subtitles } = require('./Subtitles');
const { default: Audio } = require('./Audio');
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
const { default: useSubtitleStyle } = require('./useSubtitleStyle');
const styles = require('./styles');
const Video = require('./Video');
const videoStyles = require('./Video/styles');
const { default: PictureInPictureWindow } = require('./PictureInPictureWindow');
const { default: usePictureInPicture } = require('./usePictureInPicture');
const { default: useMediaSession } = require('./useMediaSession');
const { default: useAudioDelay } = require('./useAudioDelay');

const VIDEO_SCALES = ['contain', 'cover', 'fill'];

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
    const centerRef = React.useRef(null);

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
    const { casting, playbackDevices, playingOnExternalDevice, stopBeforeLocalPlay } = cast;
    const downloads = useDownloads(true);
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

    const subtitles = useSubtitles({
        player,
        video,
        settings,
        addons: profile.addons,
        hasPremium: profile.hasPremium,
        streamStateChanged,
        syncSubtitles,
        shortcutsEnabled,
    });

    const { streamSubtitles, allSubtitleTracks, extraSubtitleTracks, subtitlesLoading } = subtitles;
    const styling = useSubtitleStyle({ player, video, settings, updateSettings, streamStateChanged, shortcutsEnabled, panel });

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
        casting: cast.browserCasting,
        playingOnExternalDevice,
        streamSubtitles,
        seeking,
        seekingRef,
        setError,
    });
    useDiscordActivity(player, video, streamingServer.selected?.transportUrl);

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

    const onVideoScaleChanged = React.useCallback((scale) => {
        setVideoScale(scale);
        streamStateChanged({ videoScale: scale });
    }, [setVideoScale, streamStateChanged]);

    const cycleScale = () => {
        const index = VIDEO_SCALES.indexOf(video.state.videoScale);
        onVideoScaleChanged(VIDEO_SCALES[(index + 1) % VIDEO_SCALES.length]);
    };

    const gestures = useTouchGestures({
        video, seek, hold, mobile: surfaceMode !== 'desktop', enabled: shortcutsEnabled, dismissedPointer,
        toggleControls: controls.toggle, togglePlayback, toggleFullscreen,
    });
    useShortcuts({
        playerRef, settings, player, video, seek, panels, hold, pipWindow: pip.window,
        focused: routeFocused, enabled: shortcutsEnabled, hasSubtitles: allSubtitleTracks.length > 0,
        swatchOpen: styling.swatchOpen, closeSwatch: styling.closeSwatch,
        statisticsAvailable: statisticsMenuAvailable, wake: controls.wake, goBack, togglePlayback,
        onNext: onNextVideoRequested, onSpeed: onPlaybackSpeedChanged, onScale: cycleScale,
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
        [styles['wide']]: panel?.id === 'subtitles',
        [styles['beside']]: panel !== null && surfaceMode === 'desktop' && !pip.window,
        [styles['night']]: settings.interfaceTheme === 'night',
        [styles['menuing']]: contextMenuOpen,
        [styles['tapping']]: gestures.tap !== null,
    });
    const actions = { selected: player.selected, video, server: streamingServer, playbackDevices, extraSubtitleTracks, downloads };
    const mobilePip = surfaceMode !== 'desktop' && pip.supported ? {
        active: pip.active,
        toggle: () => {
            closePanel();
            pip.toggle();
        },
    } : undefined;

    const renderPanel = () => {
        switch (panel?.id) {
            case 'subtitles':
                return (
                    <Subtitles
                        video={video}
                        subtitles={subtitles}
                        styling={styling}
                        view={panel.view}
                        surfaceMode={surfaceMode}
                        hasPremium={profile.hasPremium}
                        onView={(view) => openPanel({ id: 'subtitles', view })}
                        onContextMenuChange={setContextMenuOpen}
                    />
                );
            case 'audio':
                return (
                    <Audio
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
                return <Speed speed={video.state.playbackSpeed} onChange={onPlaybackSpeedChanged} />;
            case 'cast':
                return <Cast cast={cast} onClose={closePanel} />;
            case 'drawer':
                return <SideDrawer tab={panel.tab} panels={panels} player={player} video={video} onSeek={seek.commitSeek} />;
            case 'more':
                return (
                    <More {...actions} pip={mobilePip} statistics={statistics} statsExpanded={panel.statsExpanded}
                        onToggleStats={() => openPanel({ id: 'more', statsExpanded: !panel.statsExpanded })} onScale={onVideoScaleChanged} />
                );
            default:
                return null;
        }
    };
    const panelLabels = {
        subtitles: t('SUBTITLES'),
        speed: t('PLAYBACK_SPEED'),
        audio: t('AUDIO'),
        cast: t('CAST'),
        drawer: panel?.tab === 'chapters' ? t('PLAYER_CHAPTERS') : metaItemContent?.name,
        more: t('MORE'),
    };
    const variants = { subtitles: 'wide', drawer: 'drawer' };

    let center = null;
    if (pip.window) {
        center = <PipOverlay onExit={pip.toggle} />;
    } else if (error) {
        center = <Error error={error} stream={video.state.stream} serverUnavailable={isTorrent && streamingServerOffline} />;
    } else if (cast.deviceName !== null) {
        center = <CastOverlay deviceName={cast.deviceName} onDisconnect={cast.disconnect} />;
    } else if (videoLoading) {
        center = <Buffering logo={metaItemContent?.logo} progress={statistics.progress}
            statistics={loadingStatisticsEnabled && statisticsMenuAvailable ? statistics : null} />;
    }

    return (
        <div ref={playerRef} className={playerClassName}>
            <Video
                ref={containerRef}
                className={classnames(styles['layer'], styles['video-layer'], { [styles['raised']]: raised, [styles['shifted']]: shifted })}
                {...gestures.stage}
            />
            {!video.state.loaded && metaItemContent?.background && !pip.window &&
                <img className={classnames(styles['layer'], styles['background'])} src={metaItemContent.background} alt={''} />
            }
            {center &&
                <div ref={centerRef} className={classnames(styles['center'], { [styles['opaque']]: error || cast.browserCasting })}>
                    {center}
                </div>
            }
            <div className={styles['scrim']} />
            {surfaceMode === 'desktop' && !pip.window && !casting &&
                <ContextMenu on={[containerRef, centerRef]} onOpenChange={setContextMenuOpen} autoClose>
                    <Actions {...actions} contextMenu />
                </ContextMenu>
            }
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
                centered={center !== null}
                subtitlesLoading={subtitlesLoading}
                onPlay={onPlayRequested}
                onPause={onPauseRequested}
                onNext={onNextVideoRequested}
                onSkip={gestures.skip}
                onPointerDown={onBarPointerDown}
            />
            <OSD state={video.state} boost={platform.shell.active} tap={gestures.tap} onTapEnd={gestures.clearTap} hidden={contextMenuOpen || panel?.id === 'subtitles' || panel?.id === 'speed'} />
            <Prompts player={player} settings={settings} video={video} surfaceMode={surfaceMode}
                hidden={menusOpen || center !== null} onNext={onNextVideoRequested} onSeek={seek.commitSeek} />
            <Panel
                open={panel !== null}
                surfaceMode={surfaceMode}
                panelRef={panelRef}
                variant={variants[panel?.id]}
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
