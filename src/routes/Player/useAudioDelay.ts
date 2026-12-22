// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef } from 'react';
import useAudioOutput from './useAudioOutput';

const AUDIO_DELAY_SAVE_TIMEOUT = 500;

let defaultDelay: number | null = null;

type Args = {
    video: {
        state: {
            stream: unknown | null,
            audioTracks: AudioTrack[],
            audioDelay?: number | null,
            manifest?: { props: string[] } | null,
        },
        setAudioDelay: (delay: number) => void,
    },
    settings: Settings,
    updateSettings: (settings: Partial<Settings>) => void,
};

const useAudioDelay = ({ video, settings, updateSettings }: Args) => {
    const audioOutput = useAudioOutput();
    const videoRef = useRef(video);
    videoRef.current = video;
    const delaysRef = useRef(settings.audioDeviceDelays ?? {});
    const updateSettingsRef = useRef(updateSettings);
    updateSettingsRef.current = updateSettings;
    const appliedOutput = useRef<string | null>(null);
    const pendingDelay = useRef<{ output: string, delay: number } | null>(null);
    const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const audioDelaySupported = audioOutput !== null && typeof video.state.audioDelay === 'number' && video.state.manifest?.props.includes('audioDelay') === true;
    const tracksLoaded = video.state.audioTracks.length > 0;

    const saveDelay = useCallback(() => {
        if (saveTimeout.current !== null) {
            clearTimeout(saveTimeout.current);
            saveTimeout.current = null;
        }
        const pending = pendingDelay.current;
        if (pending === null) return;

        pendingDelay.current = null;
        const { [pending.output]: _previous, ...delays } = delaysRef.current;
        delaysRef.current = pending.delay === defaultDelay ? delays : { ...delays, [pending.output]: pending.delay };
        updateSettingsRef.current({ audioDeviceDelays: delaysRef.current });
    }, []);

    const changeDelay = useCallback((delay: number) => {
        if (audioOutput === null) return;

        videoRef.current.setAudioDelay(delay);
        if (pendingDelay.current !== null && pendingDelay.current.output !== audioOutput) saveDelay();
        pendingDelay.current = { output: audioOutput, delay };
        if (saveTimeout.current !== null) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(saveDelay, AUDIO_DELAY_SAVE_TIMEOUT);
    }, [audioOutput, saveDelay]);

    useEffect(() => {
        delaysRef.current = settings.audioDeviceDelays ?? {};
    }, [settings.audioDeviceDelays]);

    useEffect(() => saveDelay, [saveDelay]);

    useEffect(() => {
        if (defaultDelay === null && typeof video.state.audioDelay === 'number') {
            defaultDelay = video.state.audioDelay;
        }
    }, [video.state.audioDelay]);

    useEffect(() => {
        appliedOutput.current = null;
    }, [video.state.stream]);

    useEffect(() => {
        if (video.state.stream === null || !tracksLoaded || !audioDelaySupported || audioOutput === null || appliedOutput.current === audioOutput) {
            return;
        }

        appliedOutput.current = audioOutput;
        const pending = pendingDelay.current;
        const savedDelay = pending !== null && pending.output === audioOutput ?
            pending.delay
            :
            delaysRef.current[audioOutput] ?? defaultDelay ?? 0;
        if (savedDelay !== videoRef.current.state.audioDelay) {
            videoRef.current.setAudioDelay(savedDelay);
        }
    }, [audioDelaySupported, tracksLoaded, audioOutput, video.state.stream]);

    return {
        audioOutput,
        audioDelay: audioDelaySupported ? video.state.audioDelay as number : null,
        changeDelay,
    };
};

export default useAudioDelay;
