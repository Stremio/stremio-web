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
    stepSeek: (direction: number, short: boolean) => void,
    goBack: () => void,
    togglePlayback: () => void,
    onNext: () => void,
    onSpeed: (rate: number) => void,
    onScale: () => void,
};

const STATS = { id: 'more', statsExpanded: true } as const;
const TRACKS = { id: 'subtitles', view: 'tracks' } as const;
const HANDLER = 'player';
const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

const hasGuideModal = () => !!document.querySelector('[data-shortcuts-modal], [data-gamepad-modal]');
const isEditable = (target: EventTarget | null) =>
    target instanceof HTMLElement && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

const useShortcuts = (options: Options) => {
    const { playerRef, enabled, focused, contextMenuOpen, player, video, seek, panels, pipWindow, hasSubtitles, onScale } = options;
    const { togglePanel, drawerTab } = panels;
    const active = useRouteActive();
    const mainFocused = useRouteFocused();
    const [fullscreen, , exitFullscreen] = useFullscreen();
    const modals = useModalsContainer() as HTMLElement | null;
    const gamepad = useGamepad();
    const { shell } = usePlatform();
    const latest: MutableRefObject<Options> = useLiveRef(options);
    const details = useRef<{ timer: number, held: boolean, original: typeof panels.panel } | null>(null);
    const spacePending = useRef(false);
    const releaseFrame = useRef<number | null>(null);
    useContentGamepadNavigation(panels.panel && panels.surfaceMode !== 'sheet' ? panels.panelRef : playerRef, HANDLER);

    const changeVolume = useCallback((direction: number, wheel = false) => {
        if (hasGuideModal()) return;
        const { video } = latest.current;
        const volume = video.state.volume;
        if (volume === null || (wheel && direction > 0 && volume >= 100)) return;
        const max = shell.active && (!wheel || direction < 0) ? 200 : 100;
        video.setVolume(Math.min(max, Math.max(0, volume + direction * 5)));
    }, [latest, shell.active]);

    const seekBy = useCallback((direction: number, combo: number) => {
        if (hasGuideModal()) return;
        latest.current.stepSeek(direction, combo === 1);
    }, [latest]);

    const panelShortcuts = focused && !contextMenuOpen;
    useShortcut('seekForward', useCallback((combo) => seekBy(1, combo), [seekBy]), enabled && seek.canSeek);
    useShortcut('seekBackward', useCallback((combo) => seekBy(-1, combo), [seekBy]), enabled && seek.canSeek);
    useShortcut('volume', useCallback((combo) => changeVolume(combo === 0 ? 1 : -1), [changeVolume]), enabled);
    useShortcut('mute', useCallback(() => {
        if (hasGuideModal()) return;
        const { video } = latest.current;
        video.setMuted(!video.state.muted);
    }, [latest]), enabled);
    useShortcut('subtitlesMenu', useCallback((_combo, _key, repeat) => {
        if (!repeat && !hasGuideModal()) togglePanel(TRACKS, null);
    }, [togglePanel]), panelShortcuts && hasSubtitles);
    useShortcut('audioMenu', useCallback((_combo, _key, repeat) => {
        if (!repeat && !hasGuideModal()) togglePanel({ id: 'audio' }, null);
    }, [togglePanel]), panelShortcuts && !!video.state.audioTracks.length);
    useShortcut('infoMenu', useCallback((_combo, _key, repeat) => {
        if (!repeat && !hasGuideModal()) togglePanel({ id: 'drawer', tab: drawerTab }, null);
    }, [togglePanel, drawerTab]), panelShortcuts && player.metaItem?.type === 'Ready');
    useShortcut('speedMenu', useCallback((_combo, _key, repeat) => {
        if (!repeat && !hasGuideModal()) togglePanel({ id: 'speed' }, null);
    }, [togglePanel]), panelShortcuts && video.state.playbackSpeed !== null);
    useShortcut('speed', useCallback((combo) => {
        if (hasGuideModal()) return;
        const { video, onSpeed } = latest.current;
        const speed = video.state.playbackSpeed;
        if (speed === null) return;
        const next = speed + (combo === 0 ? -0.25 : 0.25);
        onSpeed(Math.max(0.1, Math.min(4, Math.round(next * 4) / 4)));
    }, [latest]), enabled);
    useShortcut('videoScale', useCallback(() => {
        if (!hasGuideModal()) onScale();
    }, [onScale]), enabled && video.state.videoScale !== null);
    useShortcut('playNext', useCallback(() => {
        if (hasGuideModal()) return;
        const { panels, onNext } = latest.current;
        panels.closePanel();
        onNext();
    }, [latest]), panelShortcuts);

    const finishDetails = useCallback((released: boolean) => {
        const press = details.current;
        if (!press) return;
        window.clearTimeout(press.timer);
        details.current = null;
        const { panels, statisticsAvailable } = latest.current;
        if (press.held) {
            if (panels.panel === STATS) panels.closePanel();
        } else if (released && statisticsAvailable && panels.panel === press.original) {
            panels.togglePanel(STATS, null);
        }
    }, [latest]);

    useShortcut('statisticsMenu', useCallback((_combo, _key, repeat) => {
        const { hold, panels, statisticsAvailable } = latest.current;
        if (!statisticsAvailable || repeat || details.current || hold.isActive() || hasGuideModal()) return;
        const press = { timer: 0, held: false, original: panels.panel };
        press.timer = window.setTimeout(() => {
            const { panels, statisticsAvailable } = latest.current;
            if (statisticsAvailable && panels.panel === press.original) {
                press.held = true;
                panels.openPanel(STATS, null);
            }
        }, 400);
        details.current = press;
    }, [latest]), panelShortcuts);

    const back = useCallback((event?: KeyboardEvent) => {
        const { settings, panels, pipWindow, goBack, swatchOpen, closeSwatch } = latest.current;
        const { panel, panelRef, closePanel, openPanel } = panels;
        if (hasGuideModal()) return;
        if (Array.from(modals?.children ?? []).some((child) =>
            !child.hasAttribute('data-focus-guard') && !child.contains(panelRef.current))) return;

        const fromPip = Boolean(pipWindow && event && event.currentTarget === pipWindow.document);
        if (fromPip && !panel) {
            event?.preventDefault();
            event?.stopPropagation();
            return;
        }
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
            spacePending.current = false;
            latest.current.seek.cancelKeyboardSeek();
            return;
        }
        const suppressArrows = (event: KeyboardEvent) => {
            if (!ARROWS.includes(event.key) || hasGuideModal()) return;
            const arrowEvent = event as KeyboardEvent & { spatialNavigationPrevented?: boolean };
            if (event.ctrlKey || event.metaKey || event.altKey) {
                arrowEvent.spatialNavigationPrevented = true;
                return;
            }
            const { enabled, panels, contextMenuOpen } = latest.current;
            if (enabled) {
                arrowEvent.spatialNavigationPrevented = true;
                return;
            }
            if (panels.panel && panels.surfaceMode === 'desktop' && !contextMenuOpen && !isEditable(event.target)) {
                const panel = panels.panelRef.current;
                const activeElement = document.activeElement;
                const insidePortal = activeElement instanceof HTMLElement &&
                    Boolean(modals?.contains(activeElement) || activeElement.closest('[class*="portal-layer"]'));
                if (panel && !insidePortal && (!activeElement || !panel.contains(activeElement))) {
                    arrowEvent.spatialNavigationPrevented = true;
                    event.preventDefault();
                    panel.querySelector<HTMLElement>('[tabindex="0"]:not([data-gamepad-skip])')?.focus({ preventScroll: true });
                }
            }
        };
        const down = (event: KeyboardEvent) => {
            const { enabled, hold, player, video } = latest.current;
            if (!enabled || event.defaultPrevented || event.isComposing || hasGuideModal() || isEditable(event.target)) return;
            if (ARROWS.includes(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
                event.preventDefault();
                return;
            }
            if (getKeyboardShortcutKey(event) !== 'Space' || details.current ||
                event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
            event.preventDefault();
            if (event.repeat) return;
            if (!player.live && !video.state.isLive && video.state.playbackSpeed !== null) {
                hold.start('keyboard');
            } else {
                spacePending.current = true;
            }
        };
        const up = (event: KeyboardEvent) => {
            const keys = getKeyboardShortcutKeys(event);
            const { enabled, seek, hold, togglePlayback, wake } = latest.current;
            if (keys.includes('KeyD') || keys.includes('D')) finishDetails(true);
            if (ARROWS.some((key) => keys.includes(key))) {
                const seeking = seek.keyboardSeekTime !== null;
                seek.releaseKeyboardSeek();
                if (enabled && !hasGuideModal() && (seeking || keys.includes('ArrowLeft') || keys.includes('ArrowRight'))) wake();
            }
            if (keys.includes('Space')) {
                const pending = spacePending.current;
                spacePending.current = false;
                const result = hold.finish('keyboard');
                if ((result === 'pending' || pending) && enabled && !hasGuideModal() &&
                    !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
                    togglePlayback();
                }
            }
        };
        const wheel = (event: WheelEvent) => {
            if (latest.current.enabled && !hasGuideModal() && !event.ctrlKey && event.deltaY) {
                changeVolume(event.deltaY > 0 ? -1 : 1, true);
            }
        };
        const blur = () => {
            spacePending.current = false;
            latest.current.hold.cancel();
            latest.current.seek.flushKeyboardSeek();
            finishDetails(false);
        };
        document.addEventListener('keydown', suppressArrows);
        window.addEventListener('keydown', down);
        window.addEventListener('keyup', up);
        window.addEventListener('wheel', wheel);
        window.addEventListener('blur', blur);
        pipWindow?.addEventListener('wheel', wheel);
        pipWindow?.addEventListener('blur', blur);
        return () => {
            spacePending.current = false;
            finishDetails(false);
            document.removeEventListener('keydown', suppressArrows);
            window.removeEventListener('keydown', down);
            window.removeEventListener('keyup', up);
            window.removeEventListener('wheel', wheel);
            window.removeEventListener('blur', blur);
            pipWindow?.removeEventListener('wheel', wheel);
            pipWindow?.removeEventListener('blur', blur);
        };
    }, [changeVolume, finishDetails, focused, latest, modals, pipWindow]);

    const backRef = useLiveRef(back);
    useEffect(() => {
        if (!gamepad || !focused) return;
        const waitForRelease = () => {
            const pressed = Array.from(navigator.getGamepads?.() ?? []).some((pad) => pad?.buttons[1]?.pressed);
            releaseFrame.current = pressed ? requestAnimationFrame(waitForRelease) : null;
        };
        const onBack = () => {
            if (releaseFrame.current !== null || hasGuideModal()) return;
            waitForRelease();
            if (latest.current.contextMenuOpen) {
                window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', cancelable: true }));
                return;
            }
            backRef.current();
        };
        const onPlay = () => {
            if (latest.current.enabled && !hasGuideModal()) latest.current.togglePlayback();
        };
        const onAxis = (direction?: string) => {
            const { video, settings, seek, enabled, wake } = latest.current;
            if (!enabled || hasGuideModal()) return;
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
            gamepad.off('buttonB', HANDLER, onBack);
            gamepad.off('buttonX', HANDLER, onPlay);
            gamepad.off('analogRight', HANDLER, onAxis);
        };
    }, [backRef, changeVolume, focused, gamepad, latest]);

    useEffect(() => () => {
        if (releaseFrame.current !== null) cancelAnimationFrame(releaseFrame.current);
    }, []);
};

export default useShortcuts;
