// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import type { SurfaceMode } from './types';
import type { VideoController } from './useVideo';

type Options = {
    playerRef: RefObject<HTMLDivElement>,
    video: VideoController,
    pipWindow: Window | null,
    surfaceMode: SurfaceMode,
    menusOpen: boolean,
    nextVisible: boolean,
    raised: boolean,
    casting: boolean,
    centered: boolean,
    seeking: boolean,
};

const useControls = ({ playerRef, video, pipWindow, surfaceMode, menusOpen, nextVisible, raised, casting, centered, seeking }: Options) => {
    const active = useRouteActive();
    const [immersed, setImmersed] = useState(false);
    const barPressed = useRef(false);
    const chromeRef = useRef<HTMLDivElement>(null);
    const controlBarRef = useRef<HTMLDivElement>(null);
    const { state: { manifest, paused }, containerRef, setSubtitlesOffsetMinimum } = video;
    const owner = pipWindow ?? window;
    const timer = useRef<number>();
    const mobile = surfaceMode !== 'desktop';
    const chromeInert = mobile && (menusOpen || nextVisible);
    const overlayHidden = chromeInert || (!menusOpen && !casting && !seeking && immersed && (mobile || paused === false));
    const chromeHidden = overlayHidden && (pipWindow !== null || !centered || menusOpen);

    useLayoutEffect(() => {
        if (!chromeHidden) return;
        const container = pipWindow ? controlBarRef.current : chromeRef.current;
        const activeElement = container?.ownerDocument.activeElement;
        if (activeElement instanceof HTMLElement && container?.contains(activeElement)) {
            activeElement.blur();
        }
    }, [chromeHidden, pipWindow]);

    const wake = useCallback(() => {
        owner.clearTimeout(timer.current);
        setImmersed(false);
        if (!barPressed.current && !chromeInert && !menusOpen && paused === false && active) {
            timer.current = owner.setTimeout(() => setImmersed(true), 3000);
        }
    }, [active, chromeInert, menusOpen, owner, paused]);

    const toggle = () => {
        if (overlayHidden) wake();
        else {
            owner.clearTimeout(timer.current);
            setImmersed(true);
        }
    };

    const onBarPointerDown = (event: PointerEvent) => {
        if (event.button !== 0) return;
        barPressed.current = true;
        wake();
    };

    useLayoutEffect(() => {
        if (!active) return;
        const root = pipWindow?.document.body ?? playerRef.current;
        if (!root) return;
        const release = () => {
            if (!barPressed.current) return;
            barPressed.current = false;
            wake();
        };
        const move = (event: globalThis.PointerEvent) => {
            if (event.pointerType !== 'touch') wake();
        };
        const leave = (event: globalThis.PointerEvent) => {
            if (!mobile && event.pointerType !== 'touch' && !barPressed.current) setImmersed(true);
        };
        wake();
        root.addEventListener('focusin', wake);
        root.addEventListener('pointermove', move);
        root.addEventListener('pointerleave', leave);
        owner.addEventListener('pointerup', release, true);
        owner.addEventListener('pointercancel', release, true);
        owner.addEventListener('blur', release);
        return () => {
            owner.clearTimeout(timer.current);
            barPressed.current = false;
            root.removeEventListener('focusin', wake);
            root.removeEventListener('pointermove', move);
            root.removeEventListener('pointerleave', leave);
            owner.removeEventListener('pointerup', release, true);
            owner.removeEventListener('pointercancel', release, true);
            owner.removeEventListener('blur', release);
        };
    }, [active, mobile, owner, pipWindow, playerRef, wake]);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const bar = controlBarRef.current;
        if (!active || !manifest?.props.includes('subtitlesOffsetMinimum') || !container || !bar) return;

        const update = () => {
            const height = container.getBoundingClientRect().height;
            const bottom = overlayHidden || raised ? 0 : bar.getBoundingClientRect().height;
            setSubtitlesOffsetMinimum(height > 0 ? Math.ceil(bottom / height * 100) : 0);
        };
        update();
        if (typeof ResizeObserver === 'undefined') {
            owner.addEventListener('resize', update);
            return () => owner.removeEventListener('resize', update);
        }
        const observer = new ResizeObserver(update);
        observer.observe(container);
        observer.observe(bar);
        return () => observer.disconnect();
    }, [active, containerRef, manifest, overlayHidden, owner, raised, setSubtitlesOffsetMinimum, surfaceMode]);

    return { overlayHidden, chromeInert, chromeRef, controlBarRef, onBarPointerDown, wake, toggle };
};

export default useControls;
