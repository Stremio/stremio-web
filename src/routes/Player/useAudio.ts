// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef } from 'react';
import { languages } from 'stremio/common';

const AUDIO_DELAY_SAVE_TIMEOUT = 500;

type Args = {
    player: Player,
    video: {
        state: {
            stream: unknown | null,
            audioTracks: AudioTrack[],
            selectedAudioTrackId: string | null,
            audioDelay?: number | null,
            manifest?: { props: string[] } | null,
        },
        setAudioTrack: (id: string) => void,
        setAudioDelay: (delay: number) => void,
    },
    settings: Settings,
    updateSettings: (settings: Partial<Settings>) => void,
    audioOutput: string | null,
    streamStateChanged: (state: Partial<StreamState>) => void,
};

const normalizeLanguage = (language?: string | null) => {
    if (!language) {
        return undefined;
    }

    const value = language.trim();
    return (languages.find(value) ?? languages.find(value.toLowerCase()))?.code;
};

const findPreferredTrack = (
    tracks: AudioTrack[],
    selectedId: string | null,
    savedTrack: AudioTrackState | undefined,
    globalLanguage: string | null,
    secondaryLanguage: string | null,
) => {
    const preferredLanguage = normalizeLanguage(savedTrack?.language);
    const saved = tracks.find((track) => track.id === savedTrack?.id);

    if (saved && (!preferredLanguage || normalizeLanguage(saved.lang) === preferredLanguage)) {
        return saved;
    }

    const selected = tracks.find((track) => track.id === selectedId);
    const languageOrder = [preferredLanguage, normalizeLanguage(globalLanguage), normalizeLanguage(secondaryLanguage)];
    for (const language of languageOrder) {
        if (!language) {
            continue;
        }

        const track = selected && normalizeLanguage(selected.lang) === language ?
            selected
            :
            tracks.find((track) => normalizeLanguage(track.lang) === language);
        if (track) {
            return track;
        }
    }

    return undefined;
};

const useAudio = ({ player, video, settings, updateSettings, audioOutput, streamStateChanged }: Args) => {
    const videoRef = useRef(video);
    const trackSelectionLocked = useRef(false);
    const appliedTrack = useRef<string | null>(null);

    videoRef.current = video;

    const selectTrack = useCallback((id: string) => {
        const currentVideo = videoRef.current;
        const track = currentVideo.state.audioTracks.find((track) => track.id === id);
        if (!track) {
            return;
        }

        const language = normalizeLanguage(track.lang);
        trackSelectionLocked.current = true;
        appliedTrack.current = id;
        currentVideo.setAudioTrack(id);
        streamStateChanged({ audioTrack: { id, ...(language ? { language } : {}) } });
    }, [streamStateChanged]);

    useEffect(() => {
        trackSelectionLocked.current = false;
        appliedTrack.current = null;
    }, [video.state.stream]);

    useEffect(() => {
        if (trackSelectionLocked.current || video.state.stream === null) {
            return;
        }

        const track = findPreferredTrack(
            video.state.audioTracks,
            video.state.selectedAudioTrackId,
            player.streamState?.audioTrack,
            settings.audioLanguage,
            settings.secondaryAudioLanguage,
        );
        if (!track) {
            appliedTrack.current = null;
            return;
        }

        if (appliedTrack.current === track.id) {
            return;
        }

        videoRef.current.setAudioTrack(track.id);
        appliedTrack.current = track.id;
    }, [
        player.streamState,
        settings.audioLanguage,
        settings.secondaryAudioLanguage,
        video.state.audioTracks,
        video.state.selectedAudioTrackId,
        video.state.stream,
    ]);

    const audioDelaySupported = audioOutput !== null && typeof video.state.audioDelay === 'number' && video.state.manifest?.props.includes('audioDelay') === true;
    const tracksLoaded = video.state.audioTracks.length > 0;

    const settingsRef = useRef(settings);
    settingsRef.current = settings;
    const updateSettingsRef = useRef(updateSettings);
    updateSettingsRef.current = updateSettings;
    const appliedOutput = useRef<string | null>(null);
    const pendingDelay = useRef<{ output: string, delay: number } | null>(null);
    const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    const saveDelay = useCallback(() => {
        if (saveTimeout.current !== null) {
            clearTimeout(saveTimeout.current);
            saveTimeout.current = null;
        }
        const pending = pendingDelay.current;
        if (pending === null) return;

        pendingDelay.current = null;
        const { [pending.output]: _previous, ...delays } = settingsRef.current.audioDeviceDelays ?? {};
        updateSettingsRef.current({ audioDeviceDelays: pending.delay === 0 ? delays : { ...delays, [pending.output]: pending.delay } });
    }, []);

    const changeDelay = useCallback((delay: number) => {
        if (audioOutput === null) return;

        videoRef.current.setAudioDelay(delay);
        if (pendingDelay.current !== null && pendingDelay.current.output !== audioOutput) saveDelay();
        pendingDelay.current = { output: audioOutput, delay };
        if (saveTimeout.current !== null) clearTimeout(saveTimeout.current);
        saveTimeout.current = setTimeout(saveDelay, AUDIO_DELAY_SAVE_TIMEOUT);
    }, [audioOutput, saveDelay]);

    useEffect(() => saveDelay, [saveDelay]);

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
            settingsRef.current.audioDeviceDelays?.[audioOutput] ?? 0;
        if (savedDelay !== videoRef.current.state.audioDelay) {
            videoRef.current.setAudioDelay(savedDelay);
        }
    }, [audioDelaySupported, tracksLoaded, audioOutput, video.state.stream]);

    return {
        selectTrack,
        audioDelay: audioDelaySupported ? video.state.audioDelay as number : null,
        changeDelay,
    };
};

export default useAudio;
