// Copyright (C) 2017-2026 Smart code 203358507

const React = require('react');
const { useParams } = require('react-router');
const { useSearchParams } = require('react-router-dom');
const classnames = require('classnames');
const debounce = require('lodash.debounce');
const { useTranslation } = require('react-i18next');
const { default: useRouteFocused, useRouteActive } = require('stremio/common/useRouteFocused');
const { default: useDownloads } = require('stremio/common/useDownloads');
const { useGamepad } = require('stremio/services');
const { useContentGamepadNavigation } = require('stremio/services/GamepadNavigation');
const { useProfile, useFullscreen, useBinaryState, useToast, useStreamingServer, withCoreSuspender, usePlatform, useShortcut, getKeyboardShortcutKey, getKeyboardShortcutKeys } = require('stremio/common');
const { EPG_PLAYER_NOW_REFRESH_INTERVAL, getEpgTimeRange, useLiveRefresh } = require('stremio/common/EPG');
const { useGoBack, useModalsContainer } = require('stremio-router');
const { ContextMenu } = require('stremio/components');
const { default: PlayerNavBar } = require('stremio/components/FloatingNavBar/PlayerNavBar');
const { default: Buffering } = require('./Buffering');
const VolumeChangeIndicator = require('./VolumeChangeIndicator');
const Error = require('./Error');
const ControlBar = require('./ControlBar');
const { default: MenuButtons } = require('./ControlBar/MenuButtons');
const { default: Panel } = require('./Panel');
const { default: usePanels } = require('./usePanels');
const NextVideoPopup = require('./NextVideoPopup');
const StatisticsMenu = require('./StatisticsMenu');
const OptionsMenu = require('./OptionsMenu');
const { default: CastDevicesMenu } = require('./CastDevicesMenu');
const SubtitlesMenu = require('./SubtitlesMenu');
const { default: LiveSyncSubtitlesModal } = require('./SubtitlesMenu/LiveSync/LiveSync');
const { default: AudioMenu } = require('./AudioMenu');
const SpeedMenu = require('./SpeedMenu');
const { default: SideDrawerButton } = require('./SideDrawerButton');
const { default: SideDrawer } = require('./SideDrawer');
const { default: usePlayer } = require('./usePlayer');
const { default: usePlayerSettings } = require('./usePlayerSettings');
const { default: usePlayback } = require('./usePlayback');
const { default: useNextVideo } = require('./useNextVideo');
const { default: useCast } = require('./useCast');
const { default: useDiscordActivity } = require('./useDiscordActivity');
const { default: useSeek } = require('./useSeek');
const { useClock } = require('./clock');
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
const { default: Indicator } = require('./Indicator/Indicator');
const { IntroOutroPopup } = require('./IntroOutroPopup');
const { DISMISS_INTRO_TIME, MINIMUM_OUTRO_DURATION } = require('stremio/common/CONSTANTS');
const { default: useMediaSession } = require('./useMediaSession');
const { default: useAudioDelay } = require('./useAudioDelay');

const GAMEPAD_HANDLER_ID = 'player';
const VIDEO_SCALES = ['contain', 'cover', 'fill'];

const STATISTICS = { id: 'more', statsExpanded: true };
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
    const modalsContainer = useModalsContainer();
    const { t } = useTranslation();
    const gamepad = useGamepad();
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
    const { containerRef, setPlaybackSpeed, setSubtitlesOffsetMinimum, setVideoScale } = video;
    const videoLoading = video.state.buffering || !video.state.loaded;
    const loadingStatisticsEnabled = settings.playerLoadingStatistics === true;
    const platform = usePlatform();
    const toast = useToast();
    const { time, buffered, live } = useClock(video.clock, (snapshot) => snapshot);

    const playerRef = React.useRef(null);
    const bufferingRef = React.useRef();
    const errorRef = React.useRef();

    const [immersed, setImmersed] = React.useState(true);
    const [skipIntroOutroType, setSkipIntroOutroType] = React.useState('intro');
    const setImmersedDebounced = React.useMemo(() => debounce(setImmersed, 3000), []);
    const barPressed = React.useRef(false);
    const [fullscreen, , exitFullscreen, toggleFullscreen, , setVideoElement] = useFullscreen();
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
    const { panel, panelRef, surfaceMode, compact, drawerTab, openPanel, togglePanel, closePanel, onSheetExited, dismissedPointer } = panels;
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
    const currentEpgVideo = player.live?.currentProgram ?? null;
    const upcomingVideo = isEpg ? player.live?.nextProgram ?? null : player.nextVideo;
    const epgNow = useLiveRefresh('Player', 'player', isEpg, EPG_PLAYER_NOW_REFRESH_INTERVAL);
    const livePlayback = isEpg || live !== null;
    const {
        canSeek, seeking, seekingRef, seekPending, keyboardSeekTime, seekByKeyboard,
        commitSeek: onSeekRequested, cancelKeyboardSeek, flushKeyboardSeek, releaseKeyboardSeek,
    } = useSeek(video, controller.seek, isEpg);
    const [introOutroPopupOpen, openIntroOutroPopup, closeIntroOutroPopup] = useBinaryState(false);
    const [nextVideoPopupDismissal, setNextVideoPopupDismissal] = React.useState(null);
    const nextVideoPopupDismissed = nextVideoPopupDismissal !== null && nextVideoPopupDismissal.stream === video.state.stream &&
        (!isEpg || nextVideoPopupDismissal.programId === currentEpgVideo?.id);
    const outro = Number.isFinite(player.introOutro?.outro) && Number.isFinite(video.state.duration) &&
        player.introOutro.outro > 0 && video.state.duration - player.introOutro.outro >= MINIMUM_OUTRO_DURATION ?
        player.introOutro.outro : null;
    const liveEpgRange = currentEpgVideo === null ? null : getEpgTimeRange(currentEpgVideo);
    const nextVideoRemainingTime = isEpg ?
        liveEpgRange === null ? null : liveEpgRange.endTime - epgNow
        :
        time === null || video.state.duration === null ? null : video.state.duration - time;
    const nextVideoPopupOpen = upcomingVideo !== null &&
        !nextVideoPopupDismissed && settings.bingeWatching && settings.nextVideoNotificationDuration > 0 &&
        ((outro !== null && time !== null && time >= outro) ||
            (nextVideoRemainingTime !== null && nextVideoRemainingTime > 0 &&
                nextVideoRemainingTime <= settings.nextVideoNotificationDuration));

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
        closeIntroOutroPopup,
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

    const skipIntroPopupDismissed = React.useRef(false);
    const onCastDeviceSelected = (deviceId) => {
        castToDevice(deviceId);
        closePanel();
    };

    const VIDEO_SCALE_LABELS = { contain: t('PLAYER_SCALE_FIT'), cover: t('PLAYER_SCALE_CROP'), fill: t('PLAYER_SCALE_STRETCH') };

    const {
        start: startPlaybackSpeedHold,
        finish: finishPlaybackSpeedHold,
        cancel: cancelPlaybackSpeedHold,
        isActive: isPlaybackSpeedHoldActive,
        consumeClick: consumePlaybackSpeedHoldClick,
    } = usePlaybackSpeedHold(shortcutsEnabled, video.state.stream, video.state.playbackSpeed, setPlaybackSpeed);
    const detailsHold = React.useRef(null);
    const controlBarRef = React.useRef(null);

    const HOLD_DELAY = 400;

    const { setPaused, setMuted, setVolume: onVolumeChangeRequested } = video;
    const onPlayRequested = React.useCallback(() => {
        cancelKeyboardSeek();
        if (stopBeforeLocalPlay()) return;
        playingOnExternalDevice.current = false;
        setPaused(false);
    }, [cancelKeyboardSeek, playingOnExternalDevice, setPaused, stopBeforeLocalPlay]);
    const onPauseRequested = React.useCallback(() => setPaused(true), [setPaused]);
    const onPlayRequestedDebounced = React.useMemo(() => debounce(onPlayRequested, 200), [onPlayRequested]);
    const onPauseRequestedDebounced = React.useMemo(() => debounce(onPauseRequested, 200), [onPauseRequested]);
    const onMuteRequested = React.useCallback(() => setMuted(true), [setMuted]);
    const onUnmuteRequested = React.useCallback(() => setMuted(false), [setMuted]);

    const onKeyboardSeekRequested = React.useCallback((offset) => {
        if (!canSeek) {
            return;
        }
        setImmersedDebounced.cancel();
        setImmersed(false);
        seekByKeyboard(offset);
    }, [canSeek, seekByKeyboard, setImmersedDebounced]);
    const overlayHidden = React.useMemo(() => {
        return keyboardSeekTime === null && !(seekPending && video.state.buffering) && immersed && !casting &&
            video.state.paused !== null && !video.state.paused && !menusOpen;
    }, [keyboardSeekTime, seekPending, video.state.buffering, immersed, casting, video.state.paused, menusOpen]);

    React.useEffect(() => {
        if (!video.state.manifest?.props.includes('subtitlesOffsetMinimum')) {
            return;
        }

        const videoContainerElement = containerRef.current;
        const controlBarElement = controlBarRef.current;
        if (!videoContainerElement || !controlBarElement) {
            return;
        }

        const updateSubtitlesOffsetMinimum = () => {
            const videoHeight = videoContainerElement.getBoundingClientRect().height;
            const controlBarHeight = overlayHidden || raised ? 0 : controlBarElement.getBoundingClientRect().height;
            const offsetMinimum = videoHeight > 0 ? Math.ceil(controlBarHeight / videoHeight * 100) : 0;
            setSubtitlesOffsetMinimum(offsetMinimum);
        };

        updateSubtitlesOffsetMinimum();

        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', updateSubtitlesOffsetMinimum);
            return () => window.removeEventListener('resize', updateSubtitlesOffsetMinimum);
        }

        const resizeObserver = new ResizeObserver(updateSubtitlesOffsetMinimum);
        resizeObserver.observe(videoContainerElement);
        resizeObserver.observe(controlBarElement);
        return () => resizeObserver.disconnect();
    }, [overlayHidden, pip.window, raised, video.state.manifest, setSubtitlesOffsetMinimum, containerRef]);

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

    const onDismissNextVideoPopup = React.useCallback(() => {
        setNextVideoPopupDismissal({ stream: video.state.stream, programId: currentEpgVideo?.id });
    }, [video.state.stream, currentEpgVideo?.id]);

    const onIntroOutroButtonClicked = React.useCallback(() => {
        skipIntroOutroType === 'intro' ?
            onSeekRequested(player.introOutro.intro.to)
            : onSeekRequested(video.state.duration);
        if (skipIntroOutroType === 'outro') onDismissNextVideoPopup();
        closeIntroOutroPopup();
    }, [skipIntroOutroType, player.introOutro, video.state.duration, onSeekRequested, onDismissNextVideoPopup, closeIntroOutroPopup]);

    const onDismissIntroOutroPopup = React.useCallback(() => {
        closeIntroOutroPopup();
        if (skipIntroOutroType === 'intro') {
            skipIntroPopupDismissed.current = true;
        } else {
            onDismissNextVideoPopup();
        }
    }, [skipIntroOutroType, onDismissNextVideoPopup, closeIntroOutroPopup]);

    const onVideoClick = React.useCallback(() => {
        if (dismissedPointer.current) return;
        if (video.state.paused !== null && !consumePlaybackSpeedHoldClick()) {
            if (video.state.paused) {
                onPlayRequestedDebounced();
            } else {
                onPauseRequestedDebounced();
            }
        }
    }, [dismissedPointer, video.state.paused, consumePlaybackSpeedHoldClick, onPlayRequestedDebounced, onPauseRequestedDebounced]);

    const onVideoDoubleClick = React.useCallback(() => {
        if (dismissedPointer.current) return;
        onPlayRequestedDebounced.cancel();
        onPauseRequestedDebounced.cancel();
        toggleFullscreen();
    }, [dismissedPointer, toggleFullscreen, onPauseRequestedDebounced, onPlayRequestedDebounced]);

    const onContainerMouseMove = React.useCallback(() => {
        setImmersed(false);
        if (!barPressed.current) {
            setImmersedDebounced(true);
        }
    }, [setImmersedDebounced]);

    const onContainerMouseLeave = React.useCallback(() => {
        setImmersedDebounced.cancel();
        setImmersed(true);
    }, [setImmersedDebounced]);

    const onBarMouseDown = React.useCallback((event) => {
        if (event.button !== 0) return;

        barPressed.current = true;
        setImmersedDebounced.cancel();
        setImmersed(false);
    }, [setImmersedDebounced]);

    const onPlayPause = React.useCallback(() => {
        if (shortcutsEnabled && video.state.paused !== null) {
            if (video.state.paused) {
                onPlayRequested();
            } else {
                onPauseRequested();
            }
        }
    }, [shortcutsEnabled, video.state.paused, onPauseRequested, onPlayRequested]);

    const onGamepadSeek = React.useCallback((direction) => {
        const { time } = video.clock.getSnapshot();
        if (canSeek && shortcutsEnabled && time !== null) {
            onSeekRequested(time + direction * settings.seekTimeDuration);
        }
    }, [canSeek, shortcutsEnabled, onSeekRequested, settings.seekTimeDuration, video.clock]);

    const onVolumeUp = React.useCallback(() => {
        if (shortcutsEnabled && video.state.volume !== null) {
            onVolumeChangeRequested(Math.min(video.state.volume + 5, 200));
        }
    }, [shortcutsEnabled, video.state.volume, onVolumeChangeRequested]);

    const onVolumeDown = React.useCallback(() => {
        if (shortcutsEnabled && video.state.volume !== null) {
            onVolumeChangeRequested(Math.max(video.state.volume - 5, 0));
        }
    }, [shortcutsEnabled, video.state.volume, onVolumeChangeRequested]);

    const onGamepadSeekAndVol = React.useCallback((axis) => {
        switch(axis) {
            case 'left': {
                onGamepadSeek(-1);
                break;
            }
            case 'right': {
                onGamepadSeek(1);
                break;
            }
            case 'up': {
                onVolumeUp();
                break;
            }
            case 'down': {
                onVolumeDown();
                break;
            }
        }
    }, [onGamepadSeek, onVolumeUp, onVolumeDown]);

    useContentGamepadNavigation(playerRef, GAMEPAD_HANDLER_ID);

    React.useEffect(() => {
        gamepad?.on('buttonX', GAMEPAD_HANDLER_ID, onPlayPause);
        gamepad?.on('analogRight', GAMEPAD_HANDLER_ID, onGamepadSeekAndVol);

        return () => {
            gamepad?.off('buttonX', GAMEPAD_HANDLER_ID);
            gamepad?.off('analogRight', GAMEPAD_HANDLER_ID);
        };
    }, [gamepad, onPlayPause, onGamepadSeekAndVol]);

    React.useEffect(() => {
        if (time !== null && video.state.duration !== null && player.introOutro !== null && player.seriesInfo !== null) {
            const from = player.introOutro?.intro?.from;
            const to = player.introOutro?.intro?.to;

            if (!skipIntroPopupDismissed.current && from !== null && (time >= from && time < to && time < (from + DISMISS_INTRO_TIME))) {
                setSkipIntroOutroType('intro');
                openIntroOutroPopup();
            } else if (from !== null && (time > (from + DISMISS_INTRO_TIME) && time < outro)) {
                closeIntroOutroPopup();
            } else if (outro !== null && time >= outro) {
                if (!settings.bingeWatching || player.nextVideo === null) {
                    if (!nextVideoPopupDismissed) {
                        setSkipIntroOutroType('outro');
                        openIntroOutroPopup();
                    }
                }
            } else {
                closeIntroOutroPopup();
            }
        } else {
            closeIntroOutroPopup();
        }
    }, [player.nextVideo, player.seriesInfo, time, video.state.duration, player.introOutro, outro, settings.bingeWatching, nextVideoPopupDismissed, openIntroOutroPopup, closeIntroOutroPopup]);

    React.useEffect(() => {
        skipIntroPopupDismissed.current = false;
    }, [video.state.stream]);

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

    useShortcut('seekForward', React.useCallback((combo) => {
        const seekDuration = combo === 1 ? settings.seekShortTimeDuration : settings.seekTimeDuration;
        onKeyboardSeekRequested(seekDuration);
    }, [settings.seekShortTimeDuration, settings.seekTimeDuration, onKeyboardSeekRequested]), shortcutsEnabled && canSeek);

    useShortcut('seekBackward', React.useCallback((combo) => {
        const seekDuration = combo === 1 ? settings.seekShortTimeDuration : settings.seekTimeDuration;
        onKeyboardSeekRequested(-seekDuration);
    }, [settings.seekShortTimeDuration, settings.seekTimeDuration, onKeyboardSeekRequested]), shortcutsEnabled && canSeek);

    useShortcut('mute', React.useCallback(() => {
        video.state.muted === true ? onUnmuteRequested() : onMuteRequested();
    }, [onMuteRequested, onUnmuteRequested, video.state.muted]), shortcutsEnabled);

    useShortcut('volume', React.useCallback((combo) => {
        if (video.state.volume !== null) {
            const volume = combo === 0 ? Math.min(video.state.volume + 5, 200) : Math.max(video.state.volume - 5, 0);
            onVolumeChangeRequested(volume);
        }
    }, [onVolumeChangeRequested, video.state.volume]), shortcutsEnabled);

    useShortcut('subtitlesMenu', React.useCallback(() => togglePanel(SUBTITLES), [togglePanel]), routeFocused && allSubtitleTracks.length > 0);
    useShortcut('audioMenu', React.useCallback(() => togglePanel({ id: 'audio' }), [togglePanel]), routeFocused && video.state.audioTracks.length > 0);
    useShortcut('infoMenu', React.useCallback(() => togglePanel({ id: 'drawer', tab: drawerTab }), [togglePanel, drawerTab]), routeFocused && metaItemContent !== null);
    useShortcut('speedMenu', React.useCallback(() => togglePanel({ id: 'speed' }), [togglePanel]), routeFocused && video.state.playbackSpeed !== null);

    useShortcut('speed', React.useCallback((combo) => {
        if (video.state.playbackSpeed !== null) {
            const speed = combo === 0 ? Math.max(video.state.playbackSpeed - 0.25, 0.25) : Math.min(video.state.playbackSpeed + 0.25, 2);
            onPlaybackSpeedChanged(speed);
        }
    }, [video.state.playbackSpeed, onPlaybackSpeedChanged]), shortcutsEnabled);

    useShortcut('videoScale', onVideoScaleChanged, shortcutsEnabled && video.state.videoScale !== null);

    const finishDetailsHold = React.useCallback(() => {
        const hold = detailsHold.current;
        if (hold === null) return null;

        detailsHold.current = null;
        if (hold.phase === 'pending') {
            clearTimeout(hold.timer);
        } else if (panel?.id === 'more' && panel.statsExpanded) {
            closePanel(true);
        }
        return hold.phase;
    }, [closePanel, panel]);

    const releaseDetailsHold = React.useCallback(() => {
        if (finishDetailsHold() === 'pending' && statisticsMenuAvailable) togglePanel(STATISTICS);
    }, [finishDetailsHold, statisticsMenuAvailable, togglePanel]);

    useShortcut('statisticsMenu', React.useCallback(() => {
        if (detailsHold.current !== null || isPlaybackSpeedHoldActive()) return;

        const hold = { phase: 'pending', timer: null };
        hold.timer = setTimeout(() => {
            hold.phase = 'held';
            hold.timer = null;
            if (statisticsMenuAvailable) {
                openPanel(STATISTICS);
            }
        }, HOLD_DELAY);
        detailsHold.current = hold;
    }, [statisticsMenuAvailable, openPanel, isPlaybackSpeedHoldActive]), routeFocused);

    useShortcut('playNext', React.useCallback(() => {
        closePanel();
        onNextVideoRequested();
    }, [closePanel, onNextVideoRequested]), routeFocused);

    React.useLayoutEffect(() => {
        if (!routeActive) return;
        const pipDocument = pip.window?.document;
        const onEscape = (event) => {
            if (getKeyboardShortcutKey(event) !== 'Escape') return;
            if (document.querySelector('[data-shortcuts-modal], [data-gamepad-modal]')) return;
            const otherModal = Array.from(modalsContainer?.children ?? []).some((child) =>
                !child.hasAttribute('data-focus-guard') && !child.contains(panelRef.current)
            );
            if (otherModal) return;

            const exitFullscreenFirst = settings.escExitFullscreen && fullscreen;
            if (!event.repeat && !panel && exitFullscreenFirst && event.currentTarget === document) return;

            event.preventDefault();
            event.stopPropagation();
            if (event.repeat) return;
            if (panel?.id === 'subtitles' && panel.view === 'liveSync') {
                openPanel(SUBTITLES);
            } else if (panel) {
                closePanel(true);
            } else if (exitFullscreenFirst) {
                exitFullscreen();
            } else {
                goBack();
            }
        };
        if (mainFocused) document.addEventListener('keydown', onEscape, true);
        pipDocument?.addEventListener('keydown', onEscape, true);
        return () => {
            document.removeEventListener('keydown', onEscape, true);
            pipDocument?.removeEventListener('keydown', onEscape, true);
        };
    }, [routeActive, mainFocused, pip.window, modalsContainer, panelRef, panel, openPanel, closePanel, settings.escExitFullscreen, fullscreen, exitFullscreen, goBack]);

    React.useLayoutEffect(() => {
        if (!routeFocused) {
            finishDetailsHold();
        }

        const onKeyDown = (e) => {
            const keyboardKey = getKeyboardShortcutKey(e);
            if (keyboardKey !== 'Space' || e.repeat) return;
            if (menusOpen || detailsHold.current !== null || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;

            startPlaybackSpeedHold('keyboard');
        };

        const onKeyUp = (e) => {
            const keyboardKeys = getKeyboardShortcutKeys(e);

            if (keyboardKeys.includes('KeyD') || keyboardKeys.includes('D')) {
                releaseDetailsHold();
                return;
            }

            if (!keyboardKeys.includes('Space') && !keyboardKeys.includes('ArrowRight') && !keyboardKeys.includes('ArrowLeft')) return;
            if (e.ctrlKey || e.metaKey || e.altKey || (e.shiftKey && keyboardKeys.includes('Space'))) {
                if (keyboardKeys.includes('Space')) finishPlaybackSpeedHold('keyboard');
                return;
            }

            if (keyboardKeys.includes('ArrowRight') || keyboardKeys.includes('ArrowLeft')) {
                releaseKeyboardSeek();
                setImmersed(false);
                setImmersedDebounced(true);
                return;
            }
            if (keyboardKeys.includes('Space')) {
                const phase = finishPlaybackSpeedHold('keyboard');
                if (phase === 'pending' && !menusOpen && video.state.paused !== null) {
                    if (video.state.paused) {
                        onPlayRequested();
                    } else {
                        onPauseRequested();
                    }
                }
            }
        };

        const onWheel = ({ deltaY }) => {
            if (menusOpen || video.state.volume === null) return;

            if (deltaY > 0) {
                onVolumeChangeRequested(Math.max(video.state.volume - 5, 0));
            } else {
                if (video.state.volume < 100) {
                    onVolumeChangeRequested(Math.min(video.state.volume + 5, 100));
                }
            }
        };

        const onMouseDownHold = (e) => {
            if (e.button !== 0 || dismissedPointer.current || !containerRef.current?.parentElement?.contains(e.target)) return;
            if (menusOpen || detailsHold.current !== null) return;
            if (controlBarRef.current && controlBarRef.current.contains(e.target)) return;

            startPlaybackSpeedHold('pointer');
        };

        const onMouseUp = (e) => {
            if (e.button !== 0) return;

            finishPlaybackSpeedHold('pointer');
        };

        const onBlur = () => {
            cancelPlaybackSpeedHold();
            finishDetailsHold();
            flushKeyboardSeek();
            setImmersed(false);
            setImmersedDebounced(true);
        };

        if (routeFocused) {
            window.addEventListener('keyup', onKeyUp);
            window.addEventListener('keydown', onKeyDown);
            window.addEventListener('wheel', onWheel);
            window.addEventListener('mousedown', onMouseDownHold);
            window.addEventListener('mouseup', onMouseUp);
            window.addEventListener('blur', onBlur);
        } else {
            cancelKeyboardSeek();
        }
        return () => {
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('mousedown', onMouseDownHold);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('blur', onBlur);
        };
    }, [routeFocused, menusOpen, dismissedPointer, containerRef, video.state.volume, video.state.paused, finishDetailsHold, releaseDetailsHold, cancelKeyboardSeek, flushKeyboardSeek, releaseKeyboardSeek, startPlaybackSpeedHold, finishPlaybackSpeedHold, cancelPlaybackSpeedHold, onPauseRequested, onPlayRequested, onVolumeChangeRequested, setImmersedDebounced]);

    React.useEffect(() => {
        const onBarMouseUp = () => {
            if (!barPressed.current) return;

            barPressed.current = false;
            setImmersedDebounced(true);
        };

        window.addEventListener('mouseup', onBarMouseUp);
        window.addEventListener('blur', onBarMouseUp);
        pip.window?.addEventListener('mouseup', onBarMouseUp);
        return () => {
            window.removeEventListener('mouseup', onBarMouseUp);
            window.removeEventListener('blur', onBarMouseUp);
            pip.window?.removeEventListener('mouseup', onBarMouseUp);
        };
    }, [pip.window, setImmersedDebounced]);

    React.useLayoutEffect(() => {
        return () => {
            clearTimeout(detailsHold.current?.timer);
            setImmersedDebounced.cancel();
            onPlayRequestedDebounced.cancel();
            onPauseRequestedDebounced.cancel();
        };
    }, [setImmersedDebounced, onPlayRequestedDebounced, onPauseRequestedDebounced]);

    const playerClassName = classnames(styles['player-container'], {
        [styles['overlayHidden']]: overlayHidden,
        [styles['drawer']]: panel?.id === 'drawer',
        [styles['night']]: settings.interfaceTheme === 'night',
    });
    const menuButtons = (
        <MenuButtons
            player={player}
            state={video.state}
            panels={panels}
            cast={cast}
            pip={pip}
            statisticsAvailable={statisticsMenuAvailable}
            subtitlesLoading={subtitlesLoading}
            videoScaleLabel={VIDEO_SCALE_LABELS[video.state.videoScale || 'contain']}
            onVideoScaleChanged={onVideoScaleChanged}
        />
    );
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
                if (panel.statsExpanded) return <StatisticsMenu {...statistics} />;
                return (
                    <React.Fragment>
                        {compact ? menuButtons : null}
                        {options}
                    </React.Fragment>
                );
            default:
                return null;
        }
    };
    const panelLabels = {
        subtitles: t('SUBTITLES'),
        speed: t('PLAYBACK_SPEED'),
        audio: t('AUDIO_TRACKS'),
        cast: t('MOBILE_CAST_TO'),
        drawer: metaItemContent?.name,
        more: panel?.statsExpanded ? t('PLAYER_STATISTICS') : t('MORE'),
    };
    const variants = { subtitles: 'wide', drawer: 'drawer' };

    return (
        <div ref={playerRef} className={playerClassName}
            onMouseMove={onContainerMouseMove}
            onMouseOver={onContainerMouseMove}
            onMouseLeave={onContainerMouseLeave}>
            <Video
                ref={containerRef}
                className={classnames(styles['layer'], styles['video-layer'], { [styles['raised']]: raised, [styles['shifted']]: shifted })}
                onClick={onVideoClick}
                onDoubleClick={onVideoDoubleClick}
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
            {
                video.state.volume !== null && overlayHidden ?
                    <VolumeChangeIndicator
                        muted={video.state.muted}
                        volume={video.state.volume}
                    />
                    :
                    null
            }
            <ContextMenu
                on={pip.window === null ? [containerRef, bufferingRef, errorRef] : [bufferingRef, errorRef]}
                onOpenChange={setContextMenuOpen}
                autoClose
            >
                {options}
            </ContextMenu>
            <PlayerNavBar
                className={classnames(styles['layer'], styles['nav-bar-layer'])}
                title={player.title !== null ? player.title : ''}
                hdrInfo={video.state.hdrInfo}
                showClock={settings.showClockInPlayer}
                onMouseDown={onBarMouseDown}
            />
            {
                player.metaItem?.type === 'Ready' ?
                    <SideDrawerButton
                        className={classnames(styles['layer'], styles['side-drawer-button-layer'], { [styles['hidden']]: panel?.id === 'drawer' })}
                        onClick={(event) => togglePanel({ id: 'drawer', tab: drawerTab }, event.currentTarget)}
                    />
                    :
                    null
            }
            {
                pip.window !== null ?
                    <PictureInPictureWindow
                        className={playerClassName}
                        videoClassName={classnames(styles['layer'], videoStyles['video-container'])}
                        pictureInPictureWindow={pip.window}
                        videoRef={containerRef}
                        onVideoClick={onVideoClick}
                    />
                    :
                    null
            }
            <ControlBar
                key={pip.window === null ? 'page' : 'picture-in-picture'}
                ref={controlBarRef}
                container={pip.window?.document.body}
                className={classnames(styles['layer'], styles['control-bar-layer'])}
                paused={video.state.paused}
                time={keyboardSeekTime ?? time}
                duration={video.state.duration}
                buffered={buffered}
                volume={video.state.volume}
                muted={video.state.muted}
                playbackSpeed={video.state.playbackSpeed}
                nextVideo={isEpg ? null : player.nextVideo}
                introOutro={player.introOutro}
                onPlayRequested={onPlayRequested}
                onPauseRequested={onPauseRequested}
                onNextVideoRequested={onNextVideoRequested}
                onMuteRequested={onMuteRequested}
                onUnmuteRequested={onUnmuteRequested}
                onVolumeChangeRequested={onVolumeChangeRequested}
                onSeekRequested={onSeekRequested}
                live={livePlayback}
                liveTiming={live}
                seekable={canSeek}
                buffering={video.state.buffering || !video.state.loaded}
                menusHidden={pip.window !== null}
                onToggleMore={(event) => togglePanel({ id: 'more', statsExpanded: false }, event.currentTarget)}
                onMouseDown={onBarMouseDown}
                onTouchEnd={onContainerMouseLeave}
            >
                {compact ? null : menuButtons}
            </ControlBar>
            <Indicator
                className={classnames(styles['layer'], styles['indicator-layer'])}
                videoState={video.state}
                disabled={panel?.id === 'subtitles' || panel?.id === 'speed'}
            />
            {
                !menusOpen && nextVideoPopupOpen ?
                    <NextVideoPopup
                        className={classnames(styles['layer'], styles['menu-layer'])}
                        metaItem={metaItemContent}
                        nextVideo={upcomingVideo}
                        isEpg={isEpg}
                        onDismiss={onDismissNextVideoPopup}
                        onNextVideoRequested={isEpg ? undefined : onNextVideoRequested}
                    />
                    :
                    null
            }
            {
                !menusOpen && introOutroPopupOpen ?
                    <IntroOutroPopup
                        className={classnames(styles['layer'], styles['intro-outro-layer'])}
                        onClick={onIntroOutroButtonClicked}
                        onDismiss={onDismissIntroOutroPopup}
                        type={skipIntroOutroType}
                    />
                    :
                    null
            }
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
