// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useMediaQuery } from 'stremio/common';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import screenSizes from 'stremio/common/screen-sizes.less';
import type { DrawerTab, Panel, SurfaceMode, VideoState } from './types';

const PORTRAIT = `(orientation: portrait) and (max-width: ${screenSizes.minimum})`;
const LANDSCAPE = `(orientation: landscape) and (max-width: ${screenSizes.xsmall}) and (max-height: ${screenSizes['phone-landscape-size']})`;

type Options = {
    playerRef: RefObject<HTMLElement>,
    pipWindow: Window | null,
    player: Player,
    state: VideoState,
    hasPremium: boolean,
};

const getDrawerTab = (player: Player): DrawerTab => {
    if (player.live) return 'schedule';
    const hasVideos = player.metaItem?.type === 'Ready' && player.metaItem.content.videos.length > 0;
    return player.seriesInfo || hasVideos ? 'episodes' : 'info';
};

export const validatePanel = (panel: Panel, player: Player, state: VideoState, hasPremium: boolean): Panel => {
    switch (panel?.id) {
        case 'subtitles':
            if (panel.view === 'liveSync' && hasPremium && typeof state.selectedExtraSubtitlesTrackId === 'string') return panel;
            if (!state.subtitlesTracks.length && !state.extraSubtitlesTracks.length) return null;
            return panel.view === 'liveSync' ? { id: 'subtitles', view: 'tracks' } : panel;
        case 'audio':
            return state.audioTracks.length ? panel : null;
        case 'speed':
            return state.playbackSpeed === null ? null : panel;
        case 'cast':
            return player.selected?.stream.deepLinks?.externalPlayer?.streaming ? panel : null;
        case 'drawer': {
            if (panel.tab === 'chapters' && state.chapters.length && !player.live) return panel;
            if (player.metaItem?.type !== 'Ready') return null;
            const tab = getDrawerTab(player);
            return panel.tab === 'info' || panel.tab === tab ? panel : { id: 'drawer', tab };
        }
        case 'more':
            if (panel.statsExpanded && (player.stream?.type !== 'Ready' || !player.stream.content.infoHash)) {
                return { id: 'more', statsExpanded: false };
            }
            return panel;
        default:
            return null;
    }
};

const blurActive = (root: HTMLElement | null, exclude?: HTMLElement | null) => {
    const activeElement = root?.ownerDocument.activeElement;
    if (activeElement instanceof HTMLElement && root?.contains(activeElement) && !exclude?.contains(activeElement)) {
        activeElement.blur();
    }
};

const usePanels = ({ playerRef, pipWindow, player, state, hasPremium }: Options) => {
    const active = useRouteActive();
    const sheet = useMediaQuery(PORTRAIT);
    const side = useMediaQuery(LANDSCAPE);
    let surfaceMode: SurfaceMode = 'desktop';
    if (!pipWindow && sheet) surfaceMode = 'sheet';
    if (!pipWindow && side) surfaceMode = 'side';

    const [panel, setPanel] = useState<Panel>(null);
    const panelRef = useRef<HTMLDivElement | null>(null);
    const trigger = useRef<HTMLElement | null>(null);
    const restoreFocus = useRef(false);
    const dismissedPointer = useRef(false);
    const effectivePanel = active ? validatePanel(panel, player, state, hasPremium) : null;
    const open = effectivePanel !== null;

    useLayoutEffect(() => {
        if (panel !== effectivePanel) setPanel(effectivePanel);
    }, [effectivePanel, panel]);

    const closePanel = useCallback((restore = false) => {
        restoreFocus.current = restore;
        if (!restore) trigger.current = null;
        setPanel(null);
    }, []);

    useLayoutEffect(() => {
        if (!pipWindow) return;
        closePanel();
        const onWindowClosed = () => closePanel(trigger.current?.ownerDocument === pipWindow.document);
        pipWindow.addEventListener('pagehide', onWindowClosed);
        return () => pipWindow.removeEventListener('pagehide', onWindowClosed);
    }, [closePanel, pipWindow]);

    const restoreTrigger = useCallback(() => {
        const restore = restoreFocus.current;
        restoreFocus.current = false;
        const button = trigger.current;
        trigger.current = null;
        if (!restore || !button) return;
        const root = pipWindow?.document.body ?? playerRef.current;
        const key = button.dataset.panelTrigger;
        let candidate: HTMLElement | null = null;
        if (root?.contains(button)) candidate = button;
        else if (key) candidate = root?.querySelector<HTMLElement>(`[data-panel-trigger="${key}"]`) ?? null;
        if (candidate && candidate.getAttribute('aria-disabled') !== 'true') {
            candidate.focus({ preventScroll: true });
        }
    }, [pipWindow, playerRef]);

    useLayoutEffect(() => {
        if (!open && (surfaceMode !== 'sheet' || trigger.current?.ownerDocument !== document)) restoreTrigger();
    }, [open, restoreTrigger, surfaceMode]);

    const onSheetExited = useCallback(() => {
        if (restoreFocus.current) window.requestAnimationFrame(restoreTrigger);
    }, [restoreTrigger]);

    const openPanel = useCallback((next: NonNullable<Panel>, button?: HTMLElement | null) => {
        restoreFocus.current = false;
        const root = pipWindow?.document.body ?? playerRef.current;
        if (button !== undefined) {
            trigger.current = button && !panelRef.current?.contains(button) ? button : null;
            if (!button) blurActive(root, panelRef.current);
        }
        setPanel(next);
    }, [pipWindow, playerRef]);

    const togglePanel = useCallback((next: NonNullable<Panel>, button?: HTMLElement | null) => {
        const switchDrawer = next.id === 'drawer' && effectivePanel?.id === 'drawer' &&
            (next.tab === 'chapters') !== (effectivePanel.tab === 'chapters');
        const expandStats = next.id === 'more' && effectivePanel?.id === 'more' && next.statsExpanded && !effectivePanel.statsExpanded;
        if (next.id === effectivePanel?.id && !switchDrawer && !expandStats) {
            closePanel(false);
            if (!button) blurActive(pipWindow?.document.body ?? playerRef.current);
        } else {
            openPanel(next, button);
        }
    }, [closePanel, effectivePanel, openPanel, pipWindow, playerRef]);

    useEffect(() => {
        const root = pipWindow?.document.body ?? playerRef.current;
        if (!root || !active) return;

        const onPointerDown = (event: PointerEvent) => {
            dismissedPointer.current = false;
            const target = event.target as Element | null;
            if (!open || !target || !root.contains(target) || panelRef.current?.contains(target) ||
                target.closest?.('[data-panel-trigger]')) return;

            dismissedPointer.current = true;
            closePanel();
            blurActive(root);
        };
        const ownerDocument = root.ownerDocument;
        ownerDocument.addEventListener('pointerdown', onPointerDown, true);
        return () => ownerDocument.removeEventListener('pointerdown', onPointerDown, true);
    }, [active, closePanel, open, pipWindow, playerRef]);

    return {
        panel: effectivePanel,
        panelRef,
        surfaceMode,
        drawerTab: getDrawerTab(player),
        openPanel,
        togglePanel,
        closePanel,
        onSheetExited,
        dismissedPointer,
    };
};

export default usePanels;
