// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useRef } from 'react';
import { languages } from 'stremio/common';

type Args = {
    player: Player,
    video: {
        state: {
            manifest: { props: string[] } | null,
            stream: unknown | null,
            audioTracks: AudioTrack[],
            selectedAudioTrackId: string | null,
            pendingAudioTrackId: string | null,
            confirmedAudioTrackId: string | null,
        },
        setAudioTrack: (id: string) => void,
    },
    settings: Settings,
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

const useAudio = ({ player, video, settings, streamStateChanged }: Args) => {
    const videoRef = useRef(video);
    const trackSelectionLocked = useRef(false);
    const appliedTrack = useRef<string | null>(null);
    const requestedTrack = useRef<AudioTrack | null>(null);

    videoRef.current = video;

    const rememberTrack = useCallback((track: AudioTrack) => {
        const language = normalizeLanguage(track.lang);
        streamStateChanged({ audioTrack: { id: track.id, ...(language ? { language } : {}) } });
    }, [streamStateChanged]);

    const selectTrack = useCallback((id: string) => {
        const currentVideo = videoRef.current;
        const track = currentVideo.state.audioTracks.find((track) => track.id === id);
        if (!track) {
            return;
        }

        trackSelectionLocked.current = true;
        appliedTrack.current = id;
        if (currentVideo.state.manifest?.props.includes('confirmedAudioTrackId') &&
            (currentVideo.state.confirmedAudioTrackId !== id || currentVideo.state.pendingAudioTrackId !== null)) {
            requestedTrack.current = track;
        } else {
            requestedTrack.current = null;
            rememberTrack(track);
        }
        currentVideo.setAudioTrack(id);
    }, [rememberTrack]);

    useEffect(() => {
        trackSelectionLocked.current = false;
        appliedTrack.current = null;
        requestedTrack.current = null;
    }, [video.state.stream]);

    useEffect(() => {
        const track = requestedTrack.current;
        if (track && video.state.confirmedAudioTrackId === track.id && video.state.pendingAudioTrackId === null) {
            requestedTrack.current = null;
            rememberTrack(track);
        }
    }, [video.state.confirmedAudioTrackId, video.state.pendingAudioTrackId, rememberTrack]);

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

    return selectTrack;
};

export default useAudio;
