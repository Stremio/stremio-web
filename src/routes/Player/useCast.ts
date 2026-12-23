// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCore } from 'stremio/core';
import { useServices } from 'stremio/services';
import { usePlatform } from 'stremio/common';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import useCastDevice from './useCastDevice';
import usePlayOnDevice from './usePlayOnDevice';
import type { VideoController } from './useVideo';

declare const cast: {
    framework: {
        CastState: { CONNECTED: string },
        CastContextEventType: { CAST_STATE_CHANGED: string },
    },
};

const CAST_DEVICES_REFRESH_INTERVAL = 5000;

const useCast = (player: Player, video: VideoController, server: StreamingServer, menuOpen: boolean) => {
    const core = useCore();
    const { chromecast } = useServices();
    const { shell } = usePlatform();
    const active = useRouteActive();
    const { setPaused } = video;
    const playingOnExternalDevice = useRef(false);
    const { streamingUrl } = usePlayOnDevice(player.selected?.stream ?? null);
    const { castToDevice, stopBeforeLocalPlay, isCasting } = useCastDevice(streamingUrl, server.casting, video, playingOnExternalDevice);
    const [searching, setSearching] = useState(false);
    const [browserAvailable, setBrowserAvailable] = useState<boolean>(chromecast.active);
    const [casting, setCasting] = useState<boolean>(() => chromecast.active && chromecast.transport.getCastState() === cast.framework.CastState.CONNECTED);

    const devices = server.playbackDevices;
    const playbackDevices = useMemo(() => devices?.type === 'Ready' ? devices.content : [], [devices]);
    const castDevices = useMemo(() => playbackDevices
        .filter(({ type }) => type === 'chromecast' || type === 'tv')
        .sort((a, b) => a.type === b.type ? 0 : a.type === 'chromecast' ? -1 : 1), [playbackDevices]);

    useEffect(() => {
        if (!menuOpen || !shell.active || !active) return;

        const refresh = () => {
            void core.transport.dispatch({ action: 'StreamingServer', args: { action: 'RefreshPlaybackDevices' } });
        };
        setSearching(true);
        refresh();
        const interval = window.setInterval(refresh, CAST_DEVICES_REFRESH_INTERVAL);
        const timeout = window.setTimeout(() => setSearching(false), CAST_DEVICES_REFRESH_INTERVAL);
        return () => {
            window.clearInterval(interval);
            window.clearTimeout(timeout);
            setSearching(false);
        };
    }, [active, core.transport, menuOpen, shell.active]);

    useEffect(() => {
        const onServiceChange = () => setBrowserAvailable(chromecast.active);
        chromecast.on('stateChanged', onServiceChange);
        onServiceChange();
        return () => chromecast.off('stateChanged', onServiceChange);
    }, [chromecast]);

    useEffect(() => {
        if (!browserAvailable || !chromecast.active) {
            setCasting(false);
            return;
        }
        const { transport } = chromecast;
        const event = cast.framework.CastContextEventType.CAST_STATE_CHANGED;
        const update = () => setCasting(transport.getCastState() === cast.framework.CastState.CONNECTED);
        transport.on(event, update);
        update();
        return () => transport.off(event, update);
    }, [browserAvailable, chromecast]);

    const requestCastSession = useCallback(() => {
        if (chromecast.active) chromecast.transport.requestSession();
    }, [chromecast]);

    useEffect(() => {
        const onEvent = (name: string) => {
            if (name === 'PlayingOnDevice') {
                playingOnExternalDevice.current = true;
                setPaused(true);
            }
        };
        core.on('event', onEvent);
        return () => core.off('event', onEvent);
    }, [core, setPaused]);

    useEffect(() => {
        if (!isCasting()) playingOnExternalDevice.current = false;
    }, [video.state.stream, isCasting]);

    return {
        casting,
        castDevices,
        castDevicesLoading: shell.active && (searching || devices?.type === 'Loading'),
        shellCastSupported: shell.active && streamingUrl !== null,
        browserAvailable,
        requestCastSession,
        playbackDevices,
        playingOnExternalDevice,
        castToDevice,
        stopBeforeLocalPlay,
    };
};

export default useCast;
