// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { useGoBack } from 'stremio-router';
import { useFullscreen, usePlatform, useProfile, useStreamingServer, useToast, withCoreSuspender } from 'stremio/common';
import useDownloads from 'stremio/common/useDownloads';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import ContextMenu from 'stremio/components/ContextMenu';
import PlayerNavBar from 'stremio/components/FloatingNavBar/PlayerNavBar';
import type { Panel as PanelState, VideoError } from './types';
import usePlayer from './usePlayer';
import usePlayerSettings from './usePlayerSettings';
import usePlayerLandscapeLock from './usePlayerLandscapeLock';
import useVideo from './useVideo';
import usePlayback from './usePlayback';
import useSeek from './useSeek';
import useNextVideo from './useNextVideo';
import useAudio from './useAudio';
import useAudioDelay from './useAudioDelay';
import useSubtitles from './useSubtitles';
import useSubtitleStyle from './useSubtitleStyle';
import useCast from './useCast';
import useStatistics from './useStatistics';
import useDiscordActivity from './useDiscordActivity';
import useMediaSession from './useMediaSession';
import usePictureInPicture from './usePictureInPicture';
import usePanels from './usePanels';
import useControls from './useControls';
import useShortcuts from './useShortcuts';
import useTouchGestures from './useTouchGestures';
import usePlaybackSpeedHold from './usePlaybackSpeedHold';
import Video from './Video';
import Buffering from './Buffering';
import Error from './Error';
import CastOverlay from './CastOverlay';
import PipOverlay from './PipOverlay';
import PictureInPictureWindow from './PictureInPictureWindow';
import ControlBar, { NavActions } from './ControlBar';
import Tooltip from './ControlBar/Tooltip';
import OSD from './OSD';
import Prompts from './Prompts';
import Panel from './Panel';
import Audio from './Audio';
import Subtitles from './Subtitles';
import Cast from './Cast';
import Speed from './Speed';
import SideDrawer from './SideDrawer';
import More, { Actions } from './More';
import videoStyles from './Video/styles.less';
import styles from './Player.less';

const VIDEO_SCALES: VideoScale[] = ['contain', 'cover', 'fill'];

const streamErrorMessage = (error: LoadableError | { message: string }) => {
    if (typeof error === 'string') return error;
    if ('message' in error) return error.message;
    return error.content.message;
};

const getVariant = (panel: PanelState) => {
    if (panel?.id === 'subtitles') return 'wide';
    if (panel?.id === 'drawer') return 'drawer';
    return 'default';
};

const Player = () => {
    const { stream = '', streamTransportUrl, metaTransportUrl, type, id, videoId } = useParams();
    const params = useMemo(() => ({ stream, streamTransportUrl, metaTransportUrl, type, id, videoId }),
        [stream, streamTransportUrl, metaTransportUrl, type, id, videoId]);
    const [query] = useSearchParams();
    const { t } = useTranslation();
    const goBack = useGoBack();
    const { shell } = usePlatform();
    const { hasPremium, addons } = useProfile();
    const { settings, updateSettings } = usePlayerSettings();
    usePlayerLandscapeLock(settings.playerLandscapeLock);

    const controller = usePlayer(params);
    const { player, streamStateChanged, syncSubtitles } = controller;
    const { selected, seriesInfo, live } = player;
    const meta = player.metaItem?.type === 'Ready' ? player.metaItem.content : null;
    const server = useStreamingServer();
    const downloads = useDownloads(true);
    const video = useVideo();
    const { state, containerRef, setPlaybackSpeed, setVideoScale, setPaused } = video;
    const [videoError, setError] = useState<VideoError | null>(null);
    const error = player.stream?.type === 'Err' ? streamErrorMessage(player.stream.content) || t('PLAYER_PLAYBACK_ERROR') : videoError;
    const playerRef = useRef<HTMLDivElement>(null);
    const centerRef = useRef<HTMLDivElement>(null);
    const [fullscreen, , , toggleFullscreen, , setVideoElement] = useFullscreen();
    useEffect(() => {
        setVideoElement(containerRef.current?.querySelector('video') ?? null);
        return () => setVideoElement(null);
    }, [state.manifest, containerRef, setVideoElement]);

    const pip = usePictureInPicture({ video, shell, error });
    const panels = usePanels({ playerRef, pipWindow: pip.window, player, state, hasPremium });
    const { panel, surfaceMode, openPanel, closePanel } = panels;

    const [contextMenuOpen, setContextMenuOpen] = useState(false);
    const [nextVisible, setNextVisible] = useState(false);
    const active = useRouteActive();
    const focused = useRouteFocused() || (active && pip.focused);
    const menusOpen = panel !== null || contextMenuOpen;
    const shortcutsEnabled = focused && !menusOpen;
    const raised = panel !== null && surfaceMode === 'sheet';
    const shifted = panel !== null && surfaceMode === 'side';
    const onSheetHeightChange = useCallback((height: number) => {
        playerRef.current?.style.setProperty('--sheet-height', `${height}px`);
    }, []);

    const seek = useSeek(video, controller.seek, live !== null);
    const { seekingRef, cancelKeyboardSeek } = seek;
    const cast = useCast(player, video, server, panel?.id === 'cast');
    const { casting, playingOnExternalDevice, stopBeforeLocalPlay } = cast;
    const loading = state.buffering || !state.loaded;
    const menuInterval = panel?.id === 'more' ? 2000 : null;
    const interval = loading ? 1000 : menuInterval;
    const statistics = useStatistics(player, server, error ? null : interval);
    const audio = useAudio({ player, video, settings, streamStateChanged });
    const delay = useAudioDelay({ video, settings, updateSettings });
    const subtitles = useSubtitles({ player, video, settings, addons, hasPremium, streamStateChanged, syncSubtitles, shortcutsEnabled });
    const styling = useSubtitleStyle({ player, video, settings, updateSettings, streamStateChanged, shortcutsEnabled, panel });
    const onNext = useNextVideo({
        ...controller, events: video.events, downloads, id, bingeWatching: settings.bingeWatching, cancelKeyboardSeek,
    });
    usePlayback({
        ...controller, video, settings, streamingServer: server, forceTranscoding: query.has('forceTranscoding'),
        casting: cast.browserCasting, playingOnExternalDevice, streamSubtitles: subtitles.streamSubtitles, seekingRef, setError,
    });
    useDiscordActivity(player, video, server.selected?.transportUrl);

    const onPlay = useCallback(() => {
        cancelKeyboardSeek();
        if (stopBeforeLocalPlay()) return;
        playingOnExternalDevice.current = false;
        setPaused(false);
    }, [cancelKeyboardSeek, playingOnExternalDevice, setPaused, stopBeforeLocalPlay]);
    const onPause = useCallback(() => setPaused(true), [setPaused]);
    const togglePlayback = () => {
        if (state.paused === null) return;
        if (state.paused) onPlay();
        else onPause();
    };
    useMediaSession(video, player, fullscreen, onPlay, onPause, onNext);

    const onSpeed = (playbackSpeed: number) => {
        setPlaybackSpeed(playbackSpeed);
        streamStateChanged({ playbackSpeed });
    };
    const onScale = useCallback((videoScale: VideoScale) => {
        setVideoScale(videoScale);
        streamStateChanged({ videoScale });
    }, [setVideoScale, streamStateChanged]);
    const cycleScale = useCallback(() => {
        const index = VIDEO_SCALES.indexOf(state.videoScale ?? 'contain');
        onScale(VIDEO_SCALES[(index + 1) % VIDEO_SCALES.length]);
    }, [onScale, state.videoScale]);

    const centered = Boolean(pip.window || error || cast.deviceName !== null || loading);
    const controls = useControls({
        playerRef, video, pipWindow: pip.window, surfaceMode, menusOpen, nextVisible, raised, casting, centered,
        seeking: seek.keyboardSeekTime !== null || (seek.seekPending && state.buffering === true),
    });
    const stepSeek = useCallback((direction: number, short: boolean) => {
        const offset = direction * (short ? settings.seekShortTimeDuration : settings.seekTimeDuration);
        controls.wake();
        seek.seekByKeyboard(offset);
        if (surfaceMode === 'desktop' && !pip.window) video.events.emit('keyboardSeek', offset / 1000);
    }, [controls, pip.window, seek, settings.seekShortTimeDuration, settings.seekTimeDuration, surfaceMode, video.events]);
    const hold = usePlaybackSpeedHold(shortcutsEnabled, state.stream, state.playbackSpeed, setPlaybackSpeed);
    const gestures = useTouchGestures({
        video, seek, hold, mobile: surfaceMode !== 'desktop', enabled: shortcutsEnabled, dismissedPointer: panels.dismissedPointer,
        toggleControls: controls.toggle, togglePlayback, toggleFullscreen,
    });
    useShortcuts({
        playerRef, settings, player, video, seek, panels, hold, pipWindow: pip.window, focused, enabled: shortcutsEnabled, contextMenuOpen,
        hasSubtitles: subtitles.allSubtitleTracks.length > 0, swatchOpen: styling.swatchOpen, closeSwatch: styling.closeSwatch,
        statisticsAvailable: statistics.available, wake: controls.wake, stepSeek, goBack, togglePlayback, onNext, onSpeed, onScale: cycleScale,
    });

    const toast = useToast();
    useEffect(() => {
        const filter = (item: Parameters<typeof toast.show>[0]) => item.dataset?.type === 'CoreEvent';
        toast.addFilter(filter);
        return () => toast.removeFilter(filter);
    }, [toast]);

    const actions = { selected, video, server, playbackDevices: cast.playbackDevices, extraSubtitleTracks: subtitles.extraSubtitleTracks, downloads };
    const renderPanel = () => {
        switch (panel?.id) {
            case 'subtitles':
                return (
                    <Subtitles video={video} subtitles={subtitles} styling={styling} view={panel.view} surfaceMode={surfaceMode}
                        hasPremium={hasPremium} onView={(view) => openPanel({ id: 'subtitles', view })} onContextMenuChange={setContextMenuOpen} />
                );
            case 'audio':
                return (
                    <Audio audioTracks={state.audioTracks} selectedAudioTrackId={state.selectedAudioTrackId}
                        pendingAudioTrackId={audio.pendingAudioTrackId} onAudioTrackSelected={audio.selectTrack}
                        audioOutput={delay.audioOutput} audioDelay={delay.audioDelay} onAudioDelayChanged={delay.changeDelay} />
                );
            case 'speed':
                return state.playbackSpeed !== null && <Speed speed={state.playbackSpeed} onChange={onSpeed} />;
            case 'cast':
                return <Cast cast={cast} onClose={closePanel} />;
            case 'drawer':
                return <SideDrawer tab={panel.tab} panels={panels} player={player} video={video} onSeek={seek.commitSeek} />;
            case 'more': {
                const toggle = () => {
                    closePanel();
                    pip.toggle();
                };
                return (
                    <More {...actions} pip={surfaceMode !== 'desktop' && pip.supported ? { active: pip.active, toggle } : undefined}
                        statistics={statistics} statsExpanded={panel.statsExpanded} onScale={onScale}
                        onToggleStats={() => openPanel({ id: 'more', statsExpanded: !panel.statsExpanded })} />
                );
            }
            default:
                return null;
        }
    };
    const labels = {
        subtitles: t('SUBTITLES'), speed: t('PLAYBACK_SPEED'), audio: t('AUDIO'), cast: t('CAST'), more: t('MORE'),
        drawer: panel?.id === 'drawer' && panel.tab === 'chapters' ? t('PLAYER_CHAPTERS') : meta?.name,
    };
    const variant = getVariant(panel);

    let center = null;
    if (pip.window) {
        center = <PipOverlay onExit={pip.toggle} />;
    } else if (error) {
        const torrent = selected?.stream.infoHash || selected?.stream.url?.startsWith('magnet:');
        center = <Error error={error} stream={state.stream ?? selected?.stream ?? null}
            serverUnavailable={!!torrent && server.settings?.type === 'Err'} />;
    } else if (cast.deviceName !== null) {
        center = <CastOverlay deviceName={cast.deviceName} retry={cast.retryDeviceId !== null} onDisconnect={cast.disconnect} />;
    } else if (loading) {
        center = <Buffering logo={meta?.logo} progress={statistics.progress}
            statistics={settings.playerLoadingStatistics && statistics.available && !statistics.failed ? statistics : null} />;
    }

    const contextTargets = useMemo(() => centered ? [containerRef, centerRef] : [containerRef], [centered, containerRef]);
    let subtitle = live?.currentProgram?.title ?? undefined;
    if (!live && seriesInfo) {
        const episode = meta?.videos.find((item) => item.id === videoId);
        subtitle = [`S${seriesInfo.season}E${seriesInfo.episode}`, episode?.title].filter(Boolean).join(' · ');
    }
    const root = classNames(styles['player'], styles[surfaceMode], {
        [styles['night']]: settings.interfaceTheme === 'night',
        [styles['fit']]: state.videoScale === 'contain',
        [styles['raised']]: raised,
        [styles['shifted']]: shifted,
        [styles['menuing']]: menusOpen,
        [styles['tapping']]: gestures.tap !== null,
        [styles['beside']]: panel && surfaceMode === 'desktop' && !pip.window,
        [styles['wide']]: variant === 'wide',
        [styles['drawer']]: variant === 'drawer',
    });
    const hidden = controls.overlayHidden && styles['overlay-hidden'];

    return (
        <div ref={playerRef} className={classNames(root, !pip.window && (!center || menusOpen) && hidden)}>
            <Video ref={containerRef} className={classNames(styles['layer'], styles['video-layer'])} {...gestures.stage} />
            {!state.loaded && meta?.background && !pip.window &&
                <img className={classNames(styles['layer'], styles['background'])} src={meta.background} alt={''} />
            }
            {center &&
                <div ref={centerRef} className={classNames(styles['center'], { [styles['opaque']]: error || cast.browserCasting })}>
                    {center}
                </div>
            }
            <div className={styles['scrim']} />
            {surfaceMode === 'desktop' && !pip.window && !casting &&
                <ContextMenu on={contextTargets} onOpenChange={setContextMenuOpen} autoClose>
                    <Actions {...actions} contextMenu />
                </ContextMenu>
            }
            <div ref={controls.chromeRef} className={styles['chrome']} {...(controls.chromeInert && { inert: '' })}>
                <PlayerNavBar className={styles['nav']} title={meta?.name || player.title || ''} subtitle={subtitle}
                    hdrInfo={state.hdrInfo} showClock={settings.showClockInPlayer} onBack={goBack} onPointerDown={controls.onBarPointerDown}
                    actions={<NavActions panels={panels} cast={cast} pip={pip} />}
                    tooltip={(text, align) => <Tooltip placement={'bottom'} align={align}>{text}</Tooltip>} />
                <ControlBar key={pip.window ? 'pip' : 'page'} ref={controls.controlBarRef} player={player} video={video} seek={seek}
                    panels={panels} cast={cast} pip={pip} menusHidden={pip.window !== null} centered={centered}
                    subtitlesLoading={subtitles.subtitlesLoading} onPlay={onPlay} onPause={onPause} onNext={onNext}
                    onSkip={gestures.skip} onStepSeek={stepSeek} onWake={controls.wake} onPointerDown={controls.onBarPointerDown} />
            </div>
            {pip.window &&
                <PictureInPictureWindow className={classNames(root, hidden)} pictureInPictureWindow={pip.window}
                    videoClassName={classNames(styles['layer'], videoStyles['video-container'])}
                    videoRef={containerRef} onVideoClick={gestures.stage.onClick} />
            }
            <OSD video={video} boost={shell.active} tap={gestures.tap} onTapEnd={gestures.clearTap}
                hidden={contextMenuOpen || panel?.id === 'subtitles' || panel?.id === 'speed'} />
            <Prompts player={player} settings={settings} video={video} surfaceMode={surfaceMode}
                hidden={menusOpen || centered} onNextVisibleChange={setNextVisible} onNext={onNext} onSeek={seek.commitSeek} />
            <Panel open={panel !== null} surfaceMode={surfaceMode} panelRef={panels.panelRef} variant={variant}
                ariaLabel={panel ? labels[panel.id] : undefined} container={pip.window?.document.body}
                onClose={closePanel} onExited={panels.onSheetExited} onSheetHeightChange={onSheetHeightChange}>
                {renderPanel()}
            </Panel>
        </div>
    );
};

const PlayerFallback = () => <div className={styles['player']} />;

export default withCoreSuspender(Player, PlayerFallback);
