// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { MutableRefObject, RefObject } from 'react';
import { useModalsContainer } from 'stremio-router';
import { useGamepad } from 'stremio/services';
import { useContentGamepadNavigation } from 'stremio/services/GamepadNavigation';
import { getKeyboardShortcutKey, getKeyboardShortcutKeys, useShortcut } from 'stremio/common/Shortcuts';
import useLiveRef from 'stremio/common/useLiveRef';
import useFullscreen from 'stremio/common/Fullscreen';
import useRouteFocused, { useRouteActive } from 'stremio/common/useRouteFocused';
import { usePlatform } from 'stremio/common';
import type usePanels from './usePanels';
import type useSeek from './useSeek';
import type usePlaybackSpeedHold from './usePlaybackSpeedHold';
import type { VideoController } from './useVideo';

type Options = {
    playerRef: RefObject<HTMLDivElement>,
    settings: Settings,
    player: Player,
    video: VideoController,
    seek: ReturnType<typeof useSeek>,
    panels: ReturnType<typeof usePanels>,
    hold: ReturnType<typeof usePlaybackSpeedHold>,
    pipWindow: Window | null,
    focused: boolean,
    enabled: boolean,
    contextMenuOpen: boolean,
    hasSubtitles: boolean,
    statisticsAvailable: boolean,
    swatchOpen?: boolean,
    closeSwatch?: () => void,
    wake: () => void,
    goBack: () => void,
    togglePlayback: () => void,
    onNext: () => void,
    onSpeed: (rate: number) => void,
    onScale: () => void,
};

const STATS = { id: 'more', statsExpanded: true } as const;
const TRACKS = { id: 'subtitles', view: 'tracks' } as const;
const HANDLER = 'player';

const useShortcuts = (options: Options) => {
    const { playerRef, enabled, focused, player, video, seek, panels, pipWindow, hasSubtitles, onScale } = options;
    const { togglePanel, drawerTab } = panels;
    const active = useRouteActive();
    const mainFocused = useRouteFocused();
    const [fullscreen, , exitFullscreen] = useFullscreen();
    const modals = useModalsContainer() as HTMLElement | null;
    const gamepad = useGamepad();
    const { shell } = usePlatform();
    const latest: MutableRefObject<Options> = useLiveRef(options);
    const details = useRef<{ timer: number, held: boolean, original: typeof panels.panel } | null>(null);
    useContentGamepadNavigation(panels.panel && panels.surfaceMode === 'side' ? panels.panelRef : playerRef, HANDLER);

    const changeVolume = useCallback((direction: number, wheel = false) => {
        const { video } = latest.current;
        const volume = video.state.volume;
        if (volume === null || (wheel && direction > 0 && volume >= 100)) return;
        const max = shell.active && (!wheel || direction < 0) ? 200 : 100;
        video.setVolume(Math.min(max, Math.max(0, volume + direction * 5)));
    }, [latest, shell.active]);

    const seekBy = useCallback((direction: number, combo: number) => {
        const { settings, seek, wake, panels, video, pipWindow } = latest.current;
        const offset = direction * (combo === 1 ? settings.seekShortTimeDuration : settings.seekTimeDuration);
        wake();
        seek.seekByKeyboard(offset);
        if (panels.surfaceMode === 'desktop' && !pipWindow) video.events.emit('keyboardSeek', offset / 1000);
    }, [latest]);

    useShortcut('seekForward', useCallback((combo) => seekBy(1, combo), [seekBy]), enabled && seek.canSeek);
    useShortcut('seekBackward', useCallback((combo) => seekBy(-1, combo), [seekBy]), enabled && seek.canSeek);
    useShortcut('volume', useCallback((combo) => changeVolume(combo === 0 ? 1 : -1), [changeVolume]), enabled);
    useShortcut('mute', useCallback(() => {
        const { video } = latest.current;
        video.setMuted(!video.state.muted);
    }, [latest]), enabled);
    useShortcut('subtitlesMenu', useCallback(() => togglePanel(TRACKS), [togglePanel]), focused && hasSubtitles);
    useShortcut('audioMenu', useCallback(() => togglePanel({ id: 'audio' }), [togglePanel]), focused && !!video.state.audioTracks.length);
    useShortcut('infoMenu', useCallback(() => togglePanel({ id: 'drawer', tab: drawerTab }), [togglePanel, drawerTab]), focused && player.metaItem?.type === 'Ready');
    useShortcut('speedMenu', useCallback(() => togglePanel({ id: 'speed' }), [togglePanel]), focused && video.state.playbackSpeed !== null);
    useShortcut('speed', useCallback((combo) => {
        const { video, onSpeed } = latest.current;
        const speed = video.state.playbackSpeed;
        if (speed === null) return;
        const next = speed + (combo === 0 ? -0.25 : 0.25);
        onSpeed(Math.max(0.25, Math.min(4, Math.round(next / 0.25) * 0.25)));
    }, [latest]), enabled);
    useShortcut('videoScale', onScale, enabled && video.state.videoScale !== null);
    useShortcut('playNext', useCallback(() => {
        const { panels, onNext } = latest.current;
        panels.closePanel();
        onNext();
    }, [latest]), focused);

    const finishDetails = useCallback((released: boolean) => {
        const press = details.current;
        if (!press) return;
        window.clearTimeout(press.timer);
        details.current = null;
        const { panels, statisticsAvailable } = latest.current;
        if (press.held) {
            if (panels.panel === STATS) panels.closePanel(true);
        } else if (released && statisticsAvailable && panels.panel === press.original) {
            panels.togglePanel(STATS);
        }
    }, [latest]);

    useShortcut('statisticsMenu', useCallback((_combo, _key, repeat) => {
        const { hold, panels, statisticsAvailable } = latest.current;
        if (!statisticsAvailable || repeat || details.current || hold.isActive()) return;
        const press = { timer: 0, held: false, original: panels.panel };
        press.timer = window.setTimeout(() => {
            const { panels, statisticsAvailable } = latest.current;
            if (statisticsAvailable && panels.panel === press.original) {
                press.held = true;
                panels.openPanel(STATS);
            }
        }, 400);
        details.current = press;
    }, [latest]), focused);

    const back = useCallback((event?: KeyboardEvent) => {
        const { settings, panels, goBack, swatchOpen, closeSwatch } = latest.current;
        const { panel, panelRef, closePanel, openPanel } = panels;
        if (document.querySelector('[data-shortcuts-modal], [data-gamepad-modal]')) return;
        if (Array.from(modals?.children ?? []).some((child) =>
            !child.hasAttribute('data-focus-guard') && !child.contains(panelRef.current))) return;

        const exitFirst = settings.escExitFullscreen && fullscreen;
        if (!event?.repeat && !panel && exitFirst && event?.currentTarget === document) return;
        event?.preventDefault();
        event?.stopPropagation();
        if (event?.repeat) return;
        if (panel?.id === 'subtitles' && panel.view === 'styling' && swatchOpen) closeSwatch?.();
        else if (panel?.id === 'subtitles' && panel.view === 'liveSync') openPanel(TRACKS);
        else if (panel) closePanel(true);
        else if (exitFirst) exitFullscreen();
        else goBack();
    }, [exitFullscreen, fullscreen, latest, modals]);

    useLayoutEffect(() => {
        if (!active) return;
        const onEscape = (event: KeyboardEvent) => {
            if (getKeyboardShortcutKey(event) === 'Escape') back(event);
        };
        if (mainFocused) document.addEventListener('keydown', onEscape, true);
        pipWindow?.document.addEventListener('keydown', onEscape, true);
        return () => {
            document.removeEventListener('keydown', onEscape, true);
            pipWindow?.document.removeEventListener('keydown', onEscape, true);
        };
    }, [active, back, mainFocused, pipWindow]);

    useLayoutEffect(() => {
        if (!focused) {
            latest.current.seek.cancelKeyboardSeek();
            return;
        }
        const down = (event: KeyboardEvent) => {
            const { enabled, hold } = latest.current;
            if (!enabled || getKeyboardShortcutKey(event) !== 'Space' || details.current ||
                event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.isComposing) return;
            event.preventDefault();
            if (!event.repeat) hold.start('keyboard');
        };
        const up = (event: KeyboardEvent) => {
            const keys = getKeyboardShortcutKeys(event);
            const { enabled, seek, hold, togglePlayback, wake } = latest.current;
            if (keys.includes('KeyD') || keys.includes('D')) finishDetails(true);
            if (keys.includes('ArrowRight') || keys.includes('ArrowLeft')) {
                seek.releaseKeyboardSeek();
                if (enabled) wake();
            }
            if (keys.includes('Space') && hold.finish('keyboard') === 'pending' && enabled &&
                !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) togglePlayback();
        };
        const wheel = (event: WheelEvent) => {
            if (latest.current.enabled && !event.ctrlKey && event.deltaY) changeVolume(event.deltaY > 0 ? -1 : 1, true);
        };
        const blur = () => {
            latest.current.hold.cancel();
            latest.current.seek.flushKeyboardSeek();
            finishDetails(false);
        };
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('wheel', wheel);
        window.addEventListener('blur', blur);
        pipWindow?.addEventListener('wheel', wheel);
        pipWindow?.addEventListener('blur', blur);
        return () => {
            finishDetails(false);
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
            window.removeEventListener('wheel', wheel);
            window.removeEventListener('blur', blur);
            pipWindow?.removeEventListener('wheel', wheel);
            pipWindow?.removeEventListener('blur', blur);
        };
    }, [changeVolume, finishDetails, focused, latest, pipWindow]);

    const backRef = useLiveRef(back);
    useEffect(() => {
        if (!gamepad || !focused) return;
        let releaseFrame: number | null = null;
        const waitForRelease = () => {
            const pressed = Array.from(navigator.getGamepads?.() ?? []).some((pad) => pad?.buttons[1]?.pressed);
            releaseFrame = pressed ? requestAnimationFrame(waitForRelease) : null;
        };
        const onBack = () => {
            if (releaseFrame !== null) return;
            waitForRelease();
            if (latest.current.contextMenuOpen) {
                window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', cancelable: true }));
                return;
            }
            backRef.current();
        };
        const onPlay = () => {
            if (latest.current.enabled) latest.current.togglePlayback();
        };
        const onAxis = (direction?: string) => {
            const { video, settings, seek, enabled, wake } = latest.current;
            if (!enabled) return;
            if (direction === 'up' || direction === 'down') changeVolume(direction === 'up' ? 1 : -1);
            if (direction !== 'left' && direction !== 'right') return;
            const { time } = video.clock.getSnapshot();
            if (time !== null && seek.canSeek) {
                wake();
                seek.commitSeek(time + (direction === 'right' ? 1 : -1) * settings.seekTimeDuration);
            }
        };
        gamepad.on('buttonB', HANDLER, onBack);
        gamepad.on('buttonX', HANDLER, onPlay);
        gamepad.on('analogRight', HANDLER, onAxis);
        return () => {
            if (releaseFrame !== null) cancelAnimationFrame(releaseFrame);
            gamepad.off('buttonB', HANDLER, onBack);
            gamepad.off('buttonX', HANDLER, onPlay);
            gamepad.off('analogRight', HANDLER, onAxis);
        };
    }, [backRef, changeVolume, focused, gamepad, latest]);
};

export default useShortcuts;
