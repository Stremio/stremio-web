// Copyright (C) 2017-2026 Smart code 203358507

const React = require('react');
const { useParams } = require('react-router');
const { useSearchParams } = require('react-router-dom');
const classnames = require('classnames');
const debounce = require('lodash.debounce');
const { useTranslation } = require('react-i18next');
const { default: useRouteFocused } = require('stremio/common/useRouteFocused');
const { default: useDownloads } = require('stremio/common/useDownloads');
const { useGamepad } = require('stremio/services');
const { useContentGamepadNavigation } = require('stremio/services/GamepadNavigation');
const { useProfile, useFullscreen, useBinaryState, useToast, useStreamingServer, withCoreSuspender, usePlatform, useShortcut, getKeyboardShortcutKey, getKeyboardShortcutKeys, useMediaQuery } = require('stremio/common');
const { EPG_PLAYER_NOW_REFRESH_INTERVAL, getEpgTimeRange, useLiveRefresh } = require('stremio/common/EPG');
const { useGoBack } = require('stremio-router');
const { Transition, ContextMenu, BottomSheet } = require('stremio/components');
const { default: PlayerNavBar } = require('stremio/components/FloatingNavBar/PlayerNavBar');
const { default: Buffering } = require('./Buffering');
const VolumeChangeIndicator = require('./VolumeChangeIndicator');
const Error = require('./Error');
const ControlBar = require('./ControlBar');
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
const screenSizes = require('stremio/common/screen-sizes.less');

const GAMEPAD_HANDLER_ID = 'player';
const VIDEO_SCALES = ['contain', 'cover', 'fill'];

const SUBTITLES_SHEET_QUERY = `(orientation: portrait) and (max-width: ${screenSizes.minimum})`;
const SUBTITLES_PANEL_QUERY = `(orientation: landscape) and (max-width: ${screenSizes.xsmall}) and (max-height: ${screenSizes['phone-landscape-size']})`;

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
    const [fullscreen, , , toggleFullscreen, , setVideoElement] = useFullscreen();
    React.useEffect(() => {
        const el = containerRef.current?.querySelector('video');
        setVideoElement(el || null);
        return () => setVideoElement(null);
    }, [video.state.manifest, containerRef, setVideoElement]);

    const [optionsMenuOpen, , closeOptionsMenu, toggleOptionsMenu] = useBinaryState(false);
    const [subtitlesMenuOpen, , closeSubtitlesMenu, toggleSubtitlesMenu] = useBinaryState(false);
    const subtitlesSheet = useMediaQuery(SUBTITLES_SHEET_QUERY);
    const subtitlesPanel = useMediaQuery(SUBTITLES_PANEL_QUERY);
    const subtitlesRaised = subtitlesSheet && subtitlesMenuOpen;
    const [liveSyncMenuOpen, openLiveSyncMenu, closeLiveSyncMenu] = useBinaryState(false);
    const [audioMenuOpen, , closeAudioMenu, toggleAudioMenu] = useBinaryState(false);
    const [speedMenuOpen, , closeSpeedMenu, toggleSpeedMenu] = useBinaryState(false);
    const [statisticsMenuOpen, openStatisticsMenu, closeStatisticsMenu, toggleStatisticsMenu] = useBinaryState(false);
    const [castDevicesMenuOpen, , closeCastDevicesMenu, toggleCastDevicesMenu] = useBinaryState(false);
    const metaItemContent = player.metaItem !== null && player.metaItem.type === 'Ready' ? player.metaItem.content : null;

    const isEpg = (player.live ?? null) !== null;
    const currentEpgVideo = player.live?.currentProgram ?? null;
    const upcomingVideo = isEpg ? player.live?.nextProgram ?? null : player.nextVideo;
    const epgNow = useLiveRefresh('Player', 'player', isEpg, EPG_PLAYER_NOW_REFRESH_INTERVAL);
    const livePlayback = isEpg || video.state.isLive;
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
    const [sideDrawerOpen, , closeSideDrawer, toggleSideDrawer] = useBinaryState(false);
    const [buttonsMenuOpen, , closeButtonsMenu, toggleButtonsMenu] = useBinaryState(false);

    const menusOpen = React.useMemo(() => {
        return optionsMenuOpen || subtitlesMenuOpen || liveSyncMenuOpen || audioMenuOpen || speedMenuOpen || statisticsMenuOpen || castDevicesMenuOpen || sideDrawerOpen || buttonsMenuOpen || nextVideoPopupOpen;
    }, [optionsMenuOpen, subtitlesMenuOpen, liveSyncMenuOpen, audioMenuOpen, speedMenuOpen, statisticsMenuOpen, castDevicesMenuOpen, sideDrawerOpen, buttonsMenuOpen, nextVideoPopupOpen]);

    const closeMenus = React.useCallback(() => {
        closeOptionsMenu();
        closeSubtitlesMenu();
        closeLiveSyncMenu();
        closeAudioMenu();
        closeSpeedMenu();
        closeStatisticsMenu();
        closeCastDevicesMenu();
        closeSideDrawer();
        closeButtonsMenu();
    }, [closeOptionsMenu, closeSubtitlesMenu, closeLiveSyncMenu, closeAudioMenu, closeSpeedMenu, closeStatisticsMenu, closeCastDevicesMenu, closeSideDrawer, closeButtonsMenu]);

    const {
        casting, playbackDevices, castDevices, castDevicesLoading, shellCastSupported, browserAvailable,
        requestCastSession, playingOnExternalDevice, castToDevice, stopBeforeLocalPlay,
    } = useCast(player, video, streamingServer, castDevicesMenuOpen);
    const downloads = useDownloads(true);
    const { add: addDownload, canAdd: canAddDownload, itemsByVideoId, toggle: toggleDownload } = downloads;
    const downloadItem = player.selected?.streamRequest?.path ? itemsByVideoId.get(player.selected.streamRequest.path.id) ?? null : null;
    const onDownload = React.useCallback(() => {
        if (player.selected?.streamRequest && player.selected?.metaRequest) {
            addDownload(player.selected.stream, player.selected.streamRequest, player.selected.metaRequest);
        }
    }, [player.selected, addDownload]);
    const [error, setError] = React.useState(null);
    const statisticsInterval = videoLoading ? 1000 : (statisticsMenuOpen || optionsMenuOpen ? 2000 : null);
    const statistics = useStatistics(player, streamingServer, error ? null : statisticsInterval);
    const statisticsMenuAvailable = statistics.available;
    const pip = usePictureInPicture({ video, shell: platform.shell, error, onWindowOpened: closeMenus });
    const routeFocused = useRouteFocused() || pip.focused;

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
        menusOpen,
        routeFocused,
        closeMenus,
        closeSubtitlesMenu,
        toggleSubtitlesMenu,
        closeButtonsMenu,
        openLiveSyncMenu,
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
        closeCastDevicesMenu();
    };

    const VIDEO_SCALE_LABELS = { contain: t('PLAYER_SCALE_FIT'), cover: t('PLAYER_SCALE_CROP'), fill: t('PLAYER_SCALE_STRETCH') };

    const {
        start: startPlaybackSpeedHold,
        finish: finishPlaybackSpeedHold,
        cancel: cancelPlaybackSpeedHold,
        isActive: isPlaybackSpeedHoldActive,
        consumeClick: consumePlaybackSpeedHoldClick,
    } = usePlaybackSpeedHold(routeFocused && !menusOpen, video.state.stream, video.state.playbackSpeed, setPlaybackSpeed);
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
            const controlBarHeight = overlayHidden || subtitlesRaised ? 0 : controlBarElement.getBoundingClientRect().height;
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
    }, [overlayHidden, pip.window, subtitlesRaised, video.state.manifest, setSubtitlesOffsetMinimum, containerRef]);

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
        if (video.state.paused !== null && !consumePlaybackSpeedHoldClick()) {
            if (video.state.paused) {
                onPlayRequestedDebounced();
            } else {
                onPauseRequestedDebounced();
            }
        }
    }, [video.state.paused, consumePlaybackSpeedHoldClick, onPlayRequestedDebounced, onPauseRequestedDebounced]);

    const onVideoDoubleClick = React.useCallback(() => {
        onPlayRequestedDebounced.cancel();
        onPauseRequestedDebounced.cancel();
        toggleFullscreen();
    }, [toggleFullscreen, onPauseRequestedDebounced, onPlayRequestedDebounced]);

    const onContainerMouseDown = React.useCallback((event) => {
        if (!event.nativeEvent.optionsMenuClosePrevented) {
            closeOptionsMenu();
        }
        if (!subtitlesSheet && !event.nativeEvent.subtitlesMenuClosePrevented) {
            closeSubtitlesMenu();
        }
        if (!event.nativeEvent.liveSyncMenuClosePrevented) {
            closeLiveSyncMenu();
        }
        if (!event.nativeEvent.audioMenuClosePrevented) {
            closeAudioMenu();
        }
        if (!event.nativeEvent.speedMenuClosePrevented) {
            closeSpeedMenu();
        }
        if (!event.nativeEvent.statisticsMenuClosePrevented) {
            closeStatisticsMenu();
        }
        if (!event.nativeEvent.castDevicesMenuClosePrevented) {
            closeCastDevicesMenu();
        }

        closeSideDrawer();
    }, [subtitlesSheet, closeOptionsMenu, closeSubtitlesMenu, closeLiveSyncMenu, closeAudioMenu, closeSpeedMenu, closeStatisticsMenu, closeCastDevicesMenu, closeSideDrawer]);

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
        if (!menusOpen && !nextVideoPopupOpen && video.state.paused !== null) {
            if (video.state.paused) {
                onPlayRequested();
            } else {
                onPauseRequested();
            }
        }
    }, [menusOpen, nextVideoPopupOpen, video.state.paused, onPauseRequested, onPlayRequested]);

    const onGamepadSeek = React.useCallback((direction) => {
        const { time } = video.clock.getSnapshot();
        if (canSeek && !menusOpen && time !== null) {
            onSeekRequested(time + direction * settings.seekTimeDuration);
        }
    }, [canSeek, menusOpen, onSeekRequested, settings.seekTimeDuration, video.clock]);

    const onVolumeUp = React.useCallback(() => {
        if (!menusOpen && !nextVideoPopupOpen && video.state.volume !== null) {
            onVolumeChangeRequested(Math.min(video.state.volume + 5, 200));
        }
    }, [menusOpen, nextVideoPopupOpen, video.state.volume, onVolumeChangeRequested]);

    const onVolumeDown = React.useCallback(() => {
        if (!menusOpen && !nextVideoPopupOpen && video.state.volume !== null) {
            onVolumeChangeRequested(Math.max(video.state.volume - 5, 0));
        }
    }, [menusOpen, nextVideoPopupOpen, video.state.volume, onVolumeChangeRequested]);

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
        if (!Array.isArray(video.state.audioTracks) || video.state.audioTracks.length === 0) {
            closeAudioMenu();
        }
    }, [video.state.audioTracks, closeAudioMenu]);

    React.useEffect(() => {
        if (video.state.playbackSpeed === null) {
            closeSpeedMenu();
        }
    }, [video.state.playbackSpeed, closeSpeedMenu]);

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
    }, [settings.seekShortTimeDuration, settings.seekTimeDuration, onKeyboardSeekRequested]), !menusOpen && canSeek);

    useShortcut('seekBackward', React.useCallback((combo) => {
        const seekDuration = combo === 1 ? settings.seekShortTimeDuration : settings.seekTimeDuration;
        onKeyboardSeekRequested(-seekDuration);
    }, [settings.seekShortTimeDuration, settings.seekTimeDuration, onKeyboardSeekRequested]), !menusOpen && canSeek);

    useShortcut('mute', React.useCallback(() => {
        video.state.muted === true ? onUnmuteRequested() : onMuteRequested();
    }, [onMuteRequested, onUnmuteRequested, video.state.muted]), !menusOpen);

    useShortcut('volume', React.useCallback((combo) => {
        if (video.state.volume !== null) {
            const volume = combo === 0 ? Math.min(video.state.volume + 5, 200) : Math.max(video.state.volume - 5, 0);
            onVolumeChangeRequested(volume);
        }
    }, [onVolumeChangeRequested, video.state.volume]), !menusOpen);

    useShortcut('audioMenu', React.useCallback(() => {
        closeMenus();
        if (video.state?.audioTracks?.length > 0) {
            toggleAudioMenu();
        }
    }, [closeMenus, video.state?.audioTracks?.length, toggleAudioMenu]));

    useShortcut('infoMenu', React.useCallback(() => {
        closeMenus();
        if (player.metaItem?.type === 'Ready') {
            toggleSideDrawer();
        }
    }, [closeMenus, player.metaItem?.type, toggleSideDrawer]));

    useShortcut('speedMenu', React.useCallback(() => {
        closeMenus();
        if (video.state.playbackSpeed !== null) {
            toggleSpeedMenu();
        }
    }, [closeMenus, video.state.playbackSpeed, toggleSpeedMenu]));

    useShortcut('speed', React.useCallback((combo) => {
        if (video.state.playbackSpeed !== null) {
            const speed = combo === 0 ? Math.max(video.state.playbackSpeed - 0.25, 0.25) : Math.min(video.state.playbackSpeed + 0.25, 2);
            onPlaybackSpeedChanged(speed);
        }
    }, [video.state.playbackSpeed, onPlaybackSpeedChanged]), !menusOpen);

    useShortcut('videoScale', onVideoScaleChanged, !menusOpen && video.state.videoScale !== null);

    const finishDetailsHold = React.useCallback(() => {
        const hold = detailsHold.current;
        if (hold === null) return null;

        detailsHold.current = null;
        if (hold.phase === 'pending') {
            clearTimeout(hold.timer);
        } else {
            closeStatisticsMenu();
        }
        return hold.phase;
    }, [closeStatisticsMenu]);

    const releaseDetailsHold = React.useCallback(() => {
        if (finishDetailsHold() !== 'pending') return;

        closeMenus();
        if (statisticsMenuAvailable) {
            toggleStatisticsMenu();
        }
    }, [finishDetailsHold, closeMenus, statisticsMenuAvailable, toggleStatisticsMenu]);

    useShortcut('statisticsMenu', React.useCallback(() => {
        if (detailsHold.current !== null || isPlaybackSpeedHoldActive()) return;

        const hold = { phase: 'pending', timer: null };
        hold.timer = setTimeout(() => {
            hold.phase = 'held';
            hold.timer = null;
            if (statisticsMenuAvailable) {
                closeMenus();
                openStatisticsMenu();
            }
        }, HOLD_DELAY);
        detailsHold.current = hold;
    }, [statisticsMenuAvailable, closeMenus, openStatisticsMenu, isPlaybackSpeedHoldActive]), routeFocused);

    useShortcut('playNext', React.useCallback(() => {
        closeMenus();
        onNextVideoRequested();
    }, [closeMenus, onNextVideoRequested]));

    useShortcut('exit', React.useCallback(() => {
        closeMenus();
        if (buttonsMenuOpen) return;
        // When escExitFullscreen is enabled, FullscreenProvider handles the first
        // Escape press by leaving fullscreen. Only skip navigating back in that case,
        // otherwise Escape would never exit the player in windowed mode.
        if (settings.escExitFullscreen && fullscreen) {
            return;
        }
        goBack();
    }, [closeMenus, buttonsMenuOpen, settings.escExitFullscreen, fullscreen, goBack]));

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
            if (e.button !== 0) return; // left mouse button only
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
    }, [routeFocused, menusOpen, video.state.volume, video.state.paused, finishDetailsHold, releaseDetailsHold, cancelKeyboardSeek, flushKeyboardSeek, releaseKeyboardSeek, startPlaybackSpeedHold, finishPlaybackSpeedHold, cancelPlaybackSpeedHold, onPauseRequested, onPlayRequested, onVolumeChangeRequested, setImmersedDebounced]);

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

    return (
        <div ref={playerRef} className={classnames(styles['player-container'], { [styles['overlayHidden']]: overlayHidden })}
            onMouseDown={onContainerMouseDown}
            onMouseMove={onContainerMouseMove}
            onMouseOver={onContainerMouseMove}
            onMouseLeave={onContainerMouseLeave}>
            <Video
                ref={containerRef}
                className={classnames(styles['layer'], styles['video-layer'], { [styles['raised']]: subtitlesRaised })}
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
                menusOpen ?
                    <div className={styles['layer']} />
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
            <ContextMenu on={pip.window === null ? [containerRef, bufferingRef, errorRef] : [bufferingRef, errorRef]} autoClose>
                <OptionsMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    stream={player?.selected?.stream}
                    video={video}
                    playbackDevices={playbackDevices}
                    extraSubtitlesTracks={extraSubtitleTracks}
                    selectedExtraSubtitlesTrackId={selectedExtraSubtitleTrackId}
                    downloadItem={downloadItem}
                    onDownload={canAddDownload && player.selected?.streamRequest && player.selected?.metaRequest ? onDownload : null}
                    onToggleDownload={toggleDownload}
                />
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
                        className={classnames(styles['layer'], styles['side-drawer-button-layer'], { [styles['hidden']]: sideDrawerOpen })}
                        onClick={toggleSideDrawer}
                    />
                    :
                    null
            }
            {
                pip.window !== null ?
                    <PictureInPictureWindow
                        className={classnames(styles['player-container'], { [styles['overlayHidden']]: overlayHidden })}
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
                pictureInPicture={pip.active}
                pictureInPictureSupported={pip.supported}
                subtitlesTracks={allSubtitleTracks}
                subtitlesLoading={subtitlesLoading}
                audioTracks={video.state.audioTracks}
                metaItem={player.metaItem}
                nextVideo={isEpg ? null : player.nextVideo}
                stream={player.selected !== null ? player.selected.stream : null}
                introOutro={player?.introOutro}
                statisticsAvailable={statisticsMenuAvailable}
                onPlayRequested={onPlayRequested}
                onPauseRequested={onPauseRequested}
                onNextVideoRequested={onNextVideoRequested}
                onMuteRequested={onMuteRequested}
                onUnmuteRequested={onUnmuteRequested}
                onVolumeChangeRequested={onVolumeChangeRequested}
                onSeekRequested={onSeekRequested}
                onToggleOptionsMenu={toggleOptionsMenu}
                shellCastSupported={shellCastSupported}
                browserAvailable={browserAvailable}
                requestCastSession={requestCastSession}
                onToggleCastDevicesMenu={toggleCastDevicesMenu}
                onToggleSubtitlesMenu={toggleSubtitlesMenu}
                onToggleAudioMenu={toggleAudioMenu}
                onToggleSpeedMenu={toggleSpeedMenu}
                videoScale={video.state.videoScale}
                videoScaleLabel={VIDEO_SCALE_LABELS[video.state.videoScale || 'contain']}
                live={livePlayback}
                liveTiming={live}
                seekable={canSeek}
                buffering={video.state.buffering || !video.state.loaded}
                onVideoScaleChanged={onVideoScaleChanged}
                onToggleStatisticsMenu={toggleStatisticsMenu}
                onTogglePictureInPicture={pip.toggle}
                menusHidden={pip.window !== null}
                onToggleSideDrawer={toggleSideDrawer}
                buttonsMenuOpen={buttonsMenuOpen}
                onToggleButtonsMenu={toggleButtonsMenu}
                onCloseButtonsMenu={closeButtonsMenu}
                onMouseDown={onBarMouseDown}
                onTouchEnd={onContainerMouseLeave}
            />
            <Indicator
                className={classnames(styles['layer'], styles['indicator-layer'])}
                videoState={video.state}
                disabled={subtitlesMenuOpen || speedMenuOpen}
            />
            {
                nextVideoPopupOpen ?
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
                introOutroPopupOpen ?
                    <IntroOutroPopup
                        className={classnames(styles['layer'], styles['intro-outro-layer'])}
                        onClick={onIntroOutroButtonClicked}
                        onDismiss={onDismissIntroOutroPopup}
                        type={skipIntroOutroType}
                    />
                    :
                    null
            }
            <Transition when={statisticsMenuOpen} name={'fade'}>
                <StatisticsMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    {...statistics}
                />
            </Transition>
            <Transition when={castDevicesMenuOpen} name={'fade'}>
                <CastDevicesMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    devices={castDevices}
                    loading={castDevicesLoading}
                    onDeviceSelected={onCastDeviceSelected}
                />
            </Transition>
            <Transition when={sideDrawerOpen} name={'slide-left'}>
                <SideDrawer
                    className={classnames(styles['layer'], styles['side-drawer-layer'])}
                    metaItem={metaItemContent}
                    seriesInfo={player.seriesInfo}
                    isEpg={isEpg}
                    closeSideDrawer={closeSideDrawer}
                    selected={player.selected?.streamRequest?.path?.id}
                />
            </Transition>
            <Transition when={subtitlesMenuOpen && !subtitlesSheet} name={subtitlesPanel ? 'slide-left' : 'fade'}>
                <SubtitlesMenu
                    className={classnames(styles['layer'], subtitlesPanel ? styles['side-drawer-layer'] : styles['menu-layer'])}
                    layout={subtitlesPanel ? 'panel' : null}
                    onClose={closeSubtitlesMenu}
                    {...subtitlesMenuProps}
                />
            </Transition>
            <BottomSheet
                className={styles['subtitles-sheet']}
                title={t('SUBTITLES')}
                show={subtitlesMenuOpen && subtitlesSheet}
                onCloseRequest={closeSubtitlesMenu}
                closeOnContentClick={false}
            >
                <SubtitlesMenu layout={'sheet'} {...subtitlesMenuProps} />
            </BottomSheet>
            <Transition when={audioMenuOpen} name={'fade'}>
                <AudioMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    audioTracks={video.state.audioTracks}
                    selectedAudioTrackId={video.state.selectedAudioTrackId}
                    pendingAudioTrackId={pendingAudioTrackId}
                    onAudioTrackSelected={onAudioTrackSelected}
                    audioOutput={audioOutput}
                    audioDelay={audioDelay}
                    onAudioDelayChanged={onAudioDelayChanged}
                />
            </Transition>
            <Transition when={speedMenuOpen} name={'fade'}>
                <SpeedMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    playbackSpeed={video.state.playbackSpeed}
                    onPlaybackSpeedChanged={onPlaybackSpeedChanged}
                />
            </Transition>
            <Transition when={optionsMenuOpen} name={'fade'}>
                <OptionsMenu
                    className={classnames(styles['layer'], styles['menu-layer'])}
                    container={pip.window?.document.body}
                    stream={player.selected?.stream}
                    video={video}
                    playbackDevices={playbackDevices}
                    extraSubtitlesTracks={extraSubtitleTracks}
                    selectedExtraSubtitlesTrackId={selectedExtraSubtitleTrackId}
                    downloadItem={downloadItem}
                    onDownload={canAddDownload && player.selected?.streamRequest && player.selected?.metaRequest ? onDownload : null}
                    onToggleDownload={toggleDownload}
                />
            </Transition>
            <Transition when={liveSyncMenuOpen} name={'fade'}>
                <LiveSyncSubtitlesModal
                    {...liveSyncMenuProps}
                    onClose={closeLiveSyncMenu}
                />
            </Transition>
        </div>
    );
};

const PlayerFallback = () => (
    <div className={classnames(styles['player-container'])} />
);

module.exports = withCoreSuspender(Player, PlayerFallback);
