// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CONSTANTS, getKeyboardShortcutKey, languages, useFileDropListener, useInterval, useShortcut, useTimeout, useToast } from 'stremio/common';
import useGrowingSubtitles from './useGrowingSubtitles';
import {
    getDelayStepMultiplier,
    snapDelay,
    DELAY_REPEAT_DELAY_MS,
    DELAY_REPEAT_INTERVAL_MS,
    DELAY_STEP_MS,
} from './delay';
import {
    findBestTrack,
    formatOffset,
    getAutoSyncState,
    getDelay,
    getOffset,
    getStatus,
    isSynced,
    mergeTracks,
} from './subtitleSync';
import type {
    LiveSyncState,
    SubtitleSource,
    SubtitleTrack,
    UseSubtitlesArgs,
    UseSubtitlesResult,
} from './useSubtitles.types';

const OPEN_SUBTITLES_ADDON_ID = 'org.stremio.opensubtitlesv3';
const EXTERNAL_SUBTITLE_LOAD_ERROR = 70;

const withFallbackLabels = (tracks?: SubtitleTrack[] | null): SubtitleTrack[] => {
    if (!Array.isArray(tracks)) {
        return [];
    }

    return tracks.map((track) => ({
        ...track,
        label: track.label || track.url || '',
    }));
};

const findSubtitlesAddon = (addons: Addon[], trackId: string) => {
    return addons.find((addon) => trackId.startsWith(`${addon.transportUrl}_`));
};

const isOpenSubtitles = (addon: Addon) => {
    return addon.manifest.id === OPEN_SUBTITLES_ADDON_ID && addon.flags.official;
};

const providesSubtitles = (addon: Addon) => {
    return addon.manifest.resources?.some((resource) => {
        return (typeof resource === 'string' ? resource : resource.name) === 'subtitles';
    }) ?? false;
};

const formatSyncedMessage = (track: SubtitleTrack) => {
    const language = track.local && track.label ? track.label : languages.label(track.lang);
    const offset = getOffset(track);

    return offset ? `${language} · ${formatOffset(offset)}` : language;
};

const getLiveSyncState = (loading: boolean, previewAvailable: boolean): LiveSyncState => {
    if (loading) {
        return 'preparing';
    }

    return previewAvailable ? 'ready' : 'disabled';
};

const findTrackById = (tracks: SubtitleTrack[], id?: string | null) => {
    if (!id) {
        return undefined;
    }

    return tracks.find((track) => track.id === id);
};

const normalizeLanguage = (language?: string | null) => {
    if (!language) {
        return undefined;
    }

    const value = language.trim();
    const normalized = languages.find(value) ?? languages.find(value.toLowerCase());

    return normalized?.code;
};

const findTrackByLanguage = (tracks: SubtitleTrack[], language?: string | null) => {
    const languageCode = normalizeLanguage(language);
    if (!languageCode) {
        return undefined;
    }

    return tracks.find((track) => normalizeLanguage(track.lang) === languageCode);
};

type SubtitleCandidate = {
    source: SubtitleSource,
    id?: string,
    language?: string,
};

type ResolvedSubtitleCandidate = {
    source: SubtitleSource,
    rank: number,
    track: SubtitleTrack,
};

type SubtitleDelayHold = {
    direction: number,
    id: string,
    repeated: boolean,
    startedAt: number,
    stream: unknown,
    value: number,
};

const candidateMatchesTrack = (
    candidate: SubtitleCandidate,
    source: SubtitleSource,
    track: SubtitleTrack,
) => {
    if (candidate.source !== source || (candidate.id && candidate.id !== track.id)) {
        return false;
    }

    return !candidate.language || normalizeLanguage(track.lang) === candidate.language;
};

const resolveCandidate = (
    candidate: SubtitleCandidate,
    subtitlesTracks: SubtitleTrack[],
    extraSubtitlesTracks: SubtitleTrack[],
) => {
    const tracks = candidate.source === 'embedded' ? subtitlesTracks : extraSubtitlesTracks;
    const track = candidate.id ?
        findTrackById(tracks, candidate.id)
        :
        findTrackByLanguage(tracks, candidate.language);

    return track && (!candidate.language || normalizeLanguage(track.lang) === candidate.language) ?
        track
        :
        undefined;
};

const buildCandidates = (
    savedTrack: SubtitlesTrackState | null | undefined,
    subtitlesEnabled: boolean | undefined,
    globalLanguage: string | null,
    secondaryLanguage: string | null,
) => {
    const candidates: SubtitleCandidate[] = [];
    const languagesOrder: string[] = [];
    const savedLanguage = normalizeLanguage(savedTrack?.language);
    const savedSource: SubtitleSource | undefined = savedTrack ?
        (savedTrack.embedded ? 'embedded' : 'external')
        :
        undefined;
    const sources: SubtitleSource[] = savedSource === 'external' ?
        ['external', 'embedded']
        :
        ['embedded', 'external'];

    const addLanguage = (language?: string) => {
        if (language && !languagesOrder.includes(language)) {
            languagesOrder.push(language);
        }
    };

    if (savedSource && savedTrack?.id) {
        candidates.push({
            source: savedSource,
            id: savedTrack.id,
            ...(savedLanguage ? { language: savedLanguage } : {}),
        });
    }

    addLanguage(savedLanguage);
    addLanguage(normalizeLanguage(globalLanguage));
    addLanguage(normalizeLanguage(secondaryLanguage));
    if (subtitlesEnabled) {
        addLanguage(normalizeLanguage(CONSTANTS.DEFAULT_SUBTITLES_LANGUAGE));
    }

    // Keep language ahead of source so the selected language can cross source types.
    languagesOrder.forEach((language) => {
        sources.forEach((source) => candidates.push({ source, language }));
    });

    return candidates;
};

const resolveBestCandidate = (
    candidates: SubtitleCandidate[],
    subtitlesTracks: SubtitleTrack[],
    extraSubtitlesTracks: SubtitleTrack[],
): ResolvedSubtitleCandidate | undefined => {
    for (let rank = 0; rank < candidates.length; rank++) {
        const candidate = candidates[rank];
        const track = resolveCandidate(candidate, subtitlesTracks, extraSubtitlesTracks);
        if (track) {
            return { source: candidate.source, rank, track };
        }
    }

    return undefined;
};

const findCandidateRank = (
    candidates: SubtitleCandidate[],
    source: SubtitleSource,
    track: SubtitleTrack,
) => {
    return candidates.findIndex((candidate) => candidateMatchesTrack(candidate, source, track));
};

const useSubtitles = ({
    player,
    video,
    settings,
    addons,
    hasPremium,
    streamStateChanged,
    syncSubtitles,
    menusOpen,
    routeFocused,
    closeMenus,
    closeSubtitlesMenu,
    toggleSubtitlesMenu,
    closeButtonsMenu,
    openLiveSyncMenu,
}: UseSubtitlesArgs): UseSubtitlesResult => {
    const { t } = useTranslation();
    const { setSubtitlesDelay, setSubtitlesSize, setSubtitlesOffset } = video;
    const toast = useToast();
    const videoRef = useRef(video);
    const settingsRef = useRef(settings);
    const trackSelectionLocked = useRef(false);
    const appliedTrack = useRef<{ id: string, source: SubtitleSource } | null>(null);
    const [readyStream, setReadyStream] = useState<unknown | null>(null);
    const [loadingExtraSubtitleId, setLoadingExtraSubtitleId] = useState<string | null>(null);
    const previousSelectedExtraTrackId = useRef<string | null>(video.state.selectedExtraSubtitlesTrackId);
    const [syncTargetId, setSyncTargetId] = useState<string | null>(null);
    const manualDelay = typeof player.streamState?.subtitleDelay === 'number' ?
        player.streamState.subtitleDelay
        :
        0;
    const manualDelayRef = useRef(manualDelay);
    const subtitleDelayHold = useRef<SubtitleDelayHold | null>(null);
    const subtitleDelayInterval = useInterval(DELAY_REPEAT_INTERVAL_MS);
    const subtitleDelayTimeout = useTimeout(DELAY_REPEAT_DELAY_MS);

    videoRef.current = video;
    settingsRef.current = settings;

    useEffect(() => {
        if (video.state.stream !== null &&
            video.state.loaded === true &&
            video.state.buffering === false &&
            video.state.videoParams !== null) {
            setReadyStream((readyStream: unknown) => readyStream === video.state.stream ?
                readyStream
                :
                video.state.stream);
        }
    }, [
        video.state.buffering,
        video.state.loaded,
        video.state.stream,
        video.state.videoParams,
    ]);

    const streamSubtitles = useMemo(() => {
        return withFallbackLabels(player.selected?.stream.subtitles);
    }, [player.selected]);

    const externalSubtitles = useMemo(() => {
        return withFallbackLabels(player.subtitles);
    }, [player.subtitles]);

    const state = player.supporterSubtitles?.autoSync ?? null;
    const result = state?.result.type === 'Ready' ? state.result.content : null;
    const status = getStatus(state);
    const requestId = state?.requestId ?? null;
    const matchedOffset = result?.matchedOffsetMs;
    const extraSubtitleTracks = useMemo(() => {
        const tracks = mergeTracks(video.state.extraSubtitlesTracks, externalSubtitles);
        if (typeof matchedOffset !== 'number') {
            return tracks;
        }

        return tracks.map((track) => {
            return track.id === syncTargetId && !findSubtitlesAddon(addons, track.id) ?
                { ...track, subGroup: 0, subGroupOffset: matchedOffset }
                :
                track;
        });
    }, [addons, externalSubtitles, matchedOffset, syncTargetId, video.state.extraSubtitlesTracks]);
    const allTracks = useMemo(() => {
        return video.state.subtitlesTracks.concat(extraSubtitleTracks);
    }, [extraSubtitleTracks, video.state.subtitlesTracks]);
    const selectedExtraTrack = useMemo(() => {
        return findTrackById(extraSubtitleTracks, video.state.selectedExtraSubtitlesTrackId);
    }, [extraSubtitleTracks, video.state.selectedExtraSubtitlesTrackId]);
    const selectedSubtitleLanguage = useMemo(() => {
        const selectedTrack = selectedExtraTrack ??
            findTrackById(video.state.subtitlesTracks, video.state.selectedSubtitlesTrackId);

        return normalizeLanguage(selectedTrack?.lang);
    }, [selectedExtraTrack, video.state.selectedSubtitlesTrackId, video.state.subtitlesTracks]);
    // the outcome is announced by a toast, so only report each run once
    const reportedRequestId = useRef(status === 'loading' ? null : requestId);
    const autoSyncSelectedId = useRef<string | null>(null);
    const canSync = hasPremium
        && Boolean(player.selected?.subtitlesPath)
        && (extraSubtitleTracks.length > 0 || addons.some(providesSubtitles));
    const autoSyncReady = player.supporterSubtitles?.ready === true
        && readyStream === video.state.stream
        && video.state.loaded === true
        && video.state.videoParams !== null;
    const bestTrack = useMemo(() => {
        if (result === null) {
            return undefined;
        }

        if (selectedExtraTrack?.subGroup === 0) {
            return selectedExtraTrack;
        }

        return selectedSubtitleLanguage !== undefined ?
            findBestTrack(extraSubtitleTracks.concat(externalSubtitles)
                .filter((track) => normalizeLanguage(track.lang) === selectedSubtitleLanguage))
            :
            undefined;
    }, [externalSubtitles, extraSubtitleTracks, result, selectedExtraTrack, selectedSubtitleLanguage]);
    const selectedTrackUnsynced = selectedExtraTrack !== undefined
        && selectedExtraTrack.id !== syncTargetId
        && !isSynced(selectedExtraTrack);
    const autoSyncState = getAutoSyncState(
        autoSyncReady,
        selectedTrackUnsynced && status !== 'loading' ? 'idle' : status,
        bestTrack,
    );
    const liveSync = hasPremium ?
        getLiveSyncState(
            loadingExtraSubtitleId !== null,
            typeof video.state.selectedExtraSubtitlesTrackId === 'string' && video.state.extraSubtitlesPreview.length > 0,
        )
        :
        null;
    const hasTracks = allTracks.length > 0;
    const applySubtitleStyle = useCallback(() => {
        const currentSettings = settingsRef.current;
        const currentVideo = videoRef.current;

        currentVideo.setSubtitlesSize(currentSettings.subtitlesSize);
        currentVideo.setSubtitlesOffset(currentSettings.subtitlesOffset);
        currentVideo.setSubtitlesTextColor(currentSettings.subtitlesTextColor);
        currentVideo.setSubtitlesBackgroundColor(currentSettings.subtitlesBackgroundColor);
        currentVideo.setSubtitlesOutlineColor(currentSettings.subtitlesOutlineColor);
        currentVideo.setSubtitlesBold(currentSettings.subtitlesBold);
    }, []);

    const rememberTrack = useCallback((track: SubtitleTrack, embedded: boolean) => {
        streamStateChanged({
            subtitleTrack: {
                id: track.id,
                embedded,
                language: track.lang,
            },
            subtitlesEnabled: true,
        });
    }, [streamStateChanged]);

    const setSubtitlesTrack = useCallback((id: string | null) => {
        setLoadingExtraSubtitleId(null);
        videoRef.current.setSubtitlesTrack(id);
    }, []);

    const setExtraSubtitlesTrack = useCallback((id: string | null) => {
        autoSyncSelectedId.current = null;
        if (id === null || videoRef.current.state.selectedExtraSubtitlesTrackId !== id) {
            setLoadingExtraSubtitleId(id);
        }
        videoRef.current.setExtraSubtitlesTrack(id);
    }, []);

    const disableSubtitles = useCallback(() => {
        trackSelectionLocked.current = true;
        appliedTrack.current = null;
        setSubtitlesTrack(null);
        setExtraSubtitlesTrack(null);
        streamStateChanged({ subtitlesEnabled: false });
    }, [streamStateChanged, setSubtitlesTrack, setExtraSubtitlesTrack]);

    const selectEmbeddedTrack = useCallback((track: SubtitleTrack | null) => {
        if (!track) {
            disableSubtitles();
            return;
        }

        trackSelectionLocked.current = true;
        appliedTrack.current = { id: track.id, source: 'embedded' };
        setSubtitlesTrack(track.id);
        rememberTrack(track, true);
    }, [disableSubtitles, rememberTrack, setSubtitlesTrack]);

    // Loads the selected add-on subtitles again, for add-ons that first serve a placeholder or a partial file.
    const silentReloadId = useRef<string | null>(null);
    const reloadExtraTrack = useCallback(() => {
        if (!selectedExtraTrack) {
            return;
        }

        silentReloadId.current = selectedExtraTrack.id;
        setExtraSubtitlesTrack(null);
        setExtraSubtitlesTrack(selectedExtraTrack.id);
        setSubtitlesDelay(getDelay(manualDelayRef.current, selectedExtraTrack));
    }, [selectedExtraTrack, setExtraSubtitlesTrack, setSubtitlesDelay]);

    const reloadExtraTrackFromSource = useGrowingSubtitles({
        trackId: selectedExtraTrack?.id ?? null,
        url: typeof selectedExtraTrack?.url === 'string' ? selectedExtraTrack.url : null,
        onReload: reloadExtraTrack,
    });

    const selectExtraTrack = useCallback((track: SubtitleTrack | null) => {
        if (!track) {
            disableSubtitles();
            return;
        }

        if (track.id === videoRef.current.state.selectedExtraSubtitlesTrackId) {
            reloadExtraTrackFromSource();
            return;
        }

        trackSelectionLocked.current = true;
        appliedTrack.current = { id: track.id, source: 'external' };
        setExtraSubtitlesTrack(track.id);
        setSubtitlesDelay(getDelay(manualDelayRef.current, track));
        rememberTrack(track, false);
    }, [disableSubtitles, rememberTrack, reloadExtraTrackFromSource, setExtraSubtitlesTrack, setSubtitlesDelay]);

    const changeDelay = useCallback((delay: number) => {
        manualDelayRef.current = delay;
        setSubtitlesDelay(getDelay(delay, selectedExtraTrack));
        streamStateChanged({ subtitleDelay: delay });
    }, [selectedExtraTrack, streamStateChanged, setSubtitlesDelay]);

    // What the video actually plays is manual + the Auto Sync offset, so that is
    // what the delay controls must show and edit; they stored manual alone and
    // read as 0 while the subtitles were visibly shifted.
    const autoSyncOffset = getOffset(selectedExtraTrack) ?? 0;
    const effectiveDelay = manualDelay + autoSyncOffset;
    const changeEffectiveDelay = useCallback((delay: number) => {
        changeDelay(delay - autoSyncOffset);
    }, [autoSyncOffset, changeDelay]);

    const finishSubtitleDelayHold = useCallback((applyStep: boolean) => {
        const hold = subtitleDelayHold.current;
        subtitleDelayInterval.cancel();
        subtitleDelayTimeout.cancel();
        subtitleDelayHold.current = null;

        if (applyStep && hold && !hold.repeated) {
            const delay = hold.value + hold.direction * DELAY_STEP_MS;
            changeEffectiveDelay(snapDelay(delay, hold.direction));
        }
    }, [changeEffectiveDelay]);

    const startSubtitleDelayHold = useCallback((combo: number, _key: string, repeat: boolean, id: string) => {
        if (repeat || subtitleDelayHold.current) return;

        const hold = {
            direction: combo === 1 ? 1 : -1,
            id,
            repeated: false,
            startedAt: performance.now(),
            stream: videoRef.current.state.stream,
            value: videoRef.current.state.extraSubtitlesDelay ?? 0,
        };
        subtitleDelayHold.current = hold;

        subtitleDelayTimeout.start(() => subtitleDelayInterval.start(() => {
            if (subtitleDelayHold.current !== hold) return;
            if (videoRef.current.state.stream !== hold.stream) {
                finishSubtitleDelayHold(false);
                return;
            }

            hold.repeated = true;
            const multiplier = getDelayStepMultiplier(performance.now() - hold.startedAt);
            const delay = hold.value + hold.direction * DELAY_STEP_MS * multiplier;
            hold.value = snapDelay(delay, hold.direction);
            changeEffectiveDelay(hold.value);
        }));
    }, [changeEffectiveDelay, finishSubtitleDelayHold]);

    useEffect(() => {
        const onKeyUp = (event: KeyboardEvent) => {
            const hold = subtitleDelayHold.current;
            if (hold && hold.id === getKeyboardShortcutKey(event)) {
                finishSubtitleDelayHold(true);
            }
        };

        document.addEventListener('keyup', onKeyUp);
        return () => document.removeEventListener('keyup', onKeyUp);
    }, [finishSubtitleDelayHold]);

    useEffect(() => {
        if (menusOpen || !routeFocused) finishSubtitleDelayHold(false);
    }, [finishSubtitleDelayHold, menusOpen, routeFocused]);

    const changeSize = useCallback((size: number) => {
        setSubtitlesSize(size);
        streamStateChanged({ subtitleSize: size });
    }, [streamStateChanged, setSubtitlesSize]);

    const updateSize = useCallback((delta: number) => {
        const sizes = CONSTANTS.SUBTITLES_SIZES as number[];
        const sizeIndex = sizes.indexOf(video.state.subtitlesSize ?? -1);
        const nextIndex = Math.max(0, Math.min(sizes.length - 1, sizeIndex + delta));

        changeSize(sizes[nextIndex]);
    }, [changeSize, video.state.subtitlesSize]);

    const changeOffset = useCallback((offset: number) => {
        setSubtitlesOffset(offset);
        streamStateChanged({ subtitleOffset: offset });
    }, [streamStateChanged, setSubtitlesOffset]);

    const openLiveSync = useCallback(() => {
        closeSubtitlesMenu();
        closeButtonsMenu();
        openLiveSyncMenu();
    }, [closeButtonsMenu, closeSubtitlesMenu, openLiveSyncMenu]);

    const startAutoSync = useCallback(() => {
        const args: SupporterSubtitlesAutoSyncArgs = {
            subtitlesLanguage: selectedSubtitleLanguage,
            subtitlesDisabled: video.state.selectedSubtitlesTrackId === null && selectedExtraTrack === undefined,
        };
        const addon = selectedExtraTrack && findSubtitlesAddon(addons, selectedExtraTrack.id);
        if (selectedExtraTrack && addon && !isOpenSubtitles(addon)) {
            args.addonTransportUrl = addon.transportUrl;
            args.subtitleId = selectedExtraTrack.addonSubtitleId ?? undefined;
            args.subtitleUrl = selectedExtraTrack.url ?? undefined;
        } else if (selectedExtraTrack?.buffer instanceof ArrayBuffer) {
            args.subtitleId = selectedExtraTrack.id;
            args.subtitleBody = new TextDecoder().decode(selectedExtraTrack.buffer);
        } else if (selectedExtraTrack && !addon && selectedExtraTrack.url) {
            args.subtitleUrl = selectedExtraTrack.url;
        }

        setSyncTargetId(selectedExtraTrack?.id ?? null);
        syncSubtitles(args);
    }, [addons, selectedExtraTrack, selectedSubtitleLanguage, syncSubtitles, video.state.selectedSubtitlesTrackId]);

    const onSubtitlesDrop = useCallback((file: File, buffer: ArrayBuffer) => {
        videoRef.current.addLocalSubtitles(file.name, buffer);
    }, []);

    useFileDropListener(CONSTANTS.SUPPORTED_LOCAL_SUBTITLES, onSubtitlesDrop);

    useEffect(() => {
        if (video.state.stream !== null) {
            video.addExtraSubtitlesTracks(externalSubtitles);
        }
    }, [externalSubtitles, video.state.stream]);

    useEffect(() => {
        trackSelectionLocked.current = false;
        appliedTrack.current = null;
        setLoadingExtraSubtitleId(null);
    }, [video.state.stream]);

    useEffect(() => {
        const previousId = previousSelectedExtraTrackId.current;
        previousSelectedExtraTrackId.current = video.state.selectedExtraSubtitlesTrackId;
        if (previousId !== null && video.state.selectedExtraSubtitlesTrackId !== previousId) {
            setLoadingExtraSubtitleId((id) => id === previousId ? null : id);
        }
    }, [video.state.selectedExtraSubtitlesTrackId]);

    useEffect(() => {
        if (trackSelectionLocked.current) {
            return;
        }

        const subtitlesEnabled = player.streamState?.subtitlesEnabled;

        if (subtitlesEnabled === false || (!subtitlesEnabled && settings.subtitlesLanguage === null && settings.secondarySubtitlesLanguage === null)) {
            if (video.state.selectedSubtitlesTrackId !== null ||
                video.state.selectedExtraSubtitlesTrackId !== null) {
                setSubtitlesTrack(null);
                setExtraSubtitlesTrack(null);
            }
            appliedTrack.current = null;
            return;
        }

        const candidates = buildCandidates(player.streamState?.subtitleTrack, subtitlesEnabled, settings.subtitlesLanguage, settings.secondarySubtitlesLanguage);
        const bestCandidate = resolveBestCandidate(
            candidates,
            video.state.subtitlesTracks,
            video.state.extraSubtitlesTracks,
        );
        const selectedSource: SubtitleSource | undefined = video.state.selectedSubtitlesTrackId !== null ?
            'embedded'
            :
            video.state.selectedExtraSubtitlesTrackId !== null ?
                'external'
                :
                undefined;
        const selectedTrack = selectedSource === 'embedded' ?
            findTrackById(video.state.subtitlesTracks, video.state.selectedSubtitlesTrackId)
            :
            selectedSource === 'external' ?
                findTrackById(video.state.extraSubtitlesTracks, video.state.selectedExtraSubtitlesTrackId)
                :
                undefined;

        if (!bestCandidate) {
            if (subtitlesEnabled && selectedTrack) {
                setSubtitlesTrack(null);
                setExtraSubtitlesTrack(null);
            }
            appliedTrack.current = null;
            return;
        }

        const selectedRank = selectedTrack && selectedSource ?
            findCandidateRank(candidates, selectedSource, selectedTrack)
            :
            -1;
        const trackToApply = selectedRank === bestCandidate.rank && selectedTrack && selectedSource ?
            { source: selectedSource, track: selectedTrack }
            :
            bestCandidate;

        // Reapply once per stream even if the controller already reports the same track.
        if (appliedTrack.current?.id === trackToApply.track.id &&
            appliedTrack.current.source === trackToApply.source) {
            return;
        }

        trackToApply.source === 'embedded' ?
            setSubtitlesTrack(trackToApply.track.id)
            :
            setExtraSubtitlesTrack(trackToApply.track.id);

        const delay = player.streamState?.subtitleDelay;
        // Selecting an external track resets its delay in stremio-video.
        if (trackToApply.source === 'external' && typeof delay === 'number') {
            setSubtitlesDelay(delay);
        }
        appliedTrack.current = {
            id: trackToApply.track.id,
            source: trackToApply.source,
        };
    }, [
        player.streamState,
        settings.subtitlesLanguage,
        settings.secondarySubtitlesLanguage,
        setSubtitlesTrack,
        setExtraSubtitlesTrack,
        setSubtitlesDelay,
        video.state.extraSubtitlesTracks,
        video.state.selectedExtraSubtitlesTrackId,
        video.state.selectedSubtitlesTrackId,
        video.state.stream,
        video.state.subtitlesTracks,
    ]);

    useEffect(() => {
        if (video.state.stream === null) {
            return;
        }

        const size = player.streamState?.subtitleSize;
        if (typeof size === 'number') {
            setSubtitlesSize(size);
        }

        const offset = player.streamState?.subtitleOffset;
        if (typeof offset === 'number') {
            setSubtitlesOffset(offset);
        }
    }, [player.streamState, video.state.stream, setSubtitlesDelay, setSubtitlesSize, setSubtitlesOffset]);

    useEffect(() => {
        manualDelayRef.current = manualDelay;
        if (video.state.stream !== null && selectedExtraTrack !== undefined) {
            videoRef.current.setSubtitlesDelay(getDelay(manualDelay, selectedExtraTrack));
        }
    }, [manualDelay, selectedExtraTrack, video.state.stream]);

    useEffect(() => {
        if (!hasTracks) {
            closeSubtitlesMenu();
        }
    }, [closeSubtitlesMenu, hasTracks]);

    useEffect(() => {
        if (status === 'idle' || status === 'loading' || requestId === reportedRequestId.current) return;
        reportedRequestId.current = requestId;

        switch (status) {
            case 'ready':
            case 'no_evidence':
                if (bestTrack) {
                    if (bestTrack.id !== selectedExtraTrack?.id) {
                        selectExtraTrack(bestTrack);
                        autoSyncSelectedId.current = bestTrack.id;
                    }
                    toast.show({
                        type: 'success',
                        title: t('PLAYER_SUBTITLES_SYNCED'),
                        message: formatSyncedMessage(bestTrack),
                        timeout: 5000,
                    });
                    break;
                }

                if (status === 'no_evidence' || selectedSubtitleLanguage !== undefined) {
                    toast.show({
                        type: 'info',
                        title: t('PLAYER_SUBTITLES_AUTO_SYNC'),
                        message: t('PLAYER_SUBTITLES_AUTO_SYNC_INSUFFICIENT'),
                        timeout: 5000,
                    });
                }
                break;
            case 'error':
                toast.show({
                    type: 'error',
                    title: t('PLAYER_SUBTITLES_AUTO_SYNC'),
                    message: t('PLAYER_SUBTITLES_AUTO_SYNC_ERROR'),
                    timeout: 6000,
                });
                break;
        }
    }, [bestTrack, requestId, selectExtraTrack, selectedExtraTrack, selectedSubtitleLanguage, status, t, toast]);

    useEffect(() => {
        const onSubtitlesTrackLoaded = () => {
            toast.show({
                type: 'success',
                title: t('PLAYER_SUBTITLES_LOADED'),
                message: t('PLAYER_SUBTITLES_LOADED_EMBEDDED'),
                timeout: 3000,
            });
        };

        const onExtraSubtitlesTrackLoaded = (track: SubtitleTrack) => {
            setLoadingExtraSubtitleId((id) => id === track.id ? null : id);
            if (silentReloadId.current === track.id) {
                silentReloadId.current = null;
                return;
            }
            if (autoSyncSelectedId.current === track.id) {
                autoSyncSelectedId.current = null;
                return;
            }

            toast.show({
                type: 'success',
                title: t('PLAYER_SUBTITLES_LOADED'),
                message: track.exclusive ?
                    t('PLAYER_SUBTITLES_LOADED_EXCLUSIVE')
                    :
                    track.local ?
                        t('PLAYER_SUBTITLES_LOADED_LOCAL')
                        :
                        t('PLAYER_SUBTITLES_LOADED_ORIGIN', { origin: track.origin }),
                timeout: 3000,
            });
        };

        const onSubtitleLoadError = ({ code, track }: { code: number, track?: SubtitleTrack }) => {
            if (code === EXTERNAL_SUBTITLE_LOAD_ERROR && track) {
                setLoadingExtraSubtitleId((id) => id === track.id ? null : id);
            }
        };

        const onExtraSubtitlesTrackAdded = (track: SubtitleTrack) => {
            if (track.local) {
                trackSelectionLocked.current = true;
                appliedTrack.current = { id: track.id, source: 'external' };
                setExtraSubtitlesTrack(track.id);
            }
        };

        video.events.on('subtitlesTrackLoaded', onSubtitlesTrackLoaded);
        video.events.on('extraSubtitlesTrackLoaded', onExtraSubtitlesTrackLoaded);
        video.events.on('extraSubtitlesTrackAdded', onExtraSubtitlesTrackAdded);
        video.events.on('error', onSubtitleLoadError);
        video.events.on('implementationChanged', applySubtitleStyle);

        return () => {
            video.events.off('subtitlesTrackLoaded', onSubtitlesTrackLoaded);
            video.events.off('extraSubtitlesTrackLoaded', onExtraSubtitlesTrackLoaded);
            video.events.off('extraSubtitlesTrackAdded', onExtraSubtitlesTrackAdded);
            video.events.off('error', onSubtitleLoadError);
            video.events.off('implementationChanged', applySubtitleStyle);
        };
    }, [applySubtitleStyle, setExtraSubtitlesTrack, t, toast, video.events]);

    useShortcut('subtitlesDelay', startSubtitleDelayHold, !menusOpen);

    useShortcut('subtitlesSize', useCallback((combo) => {
        combo === 1 ? updateSize(1) : updateSize(-1);
    }, [updateSize]), !menusOpen);

    useShortcut('toggleSubtitles', useCallback(() => {
        const subtitlesEnabled = video.state.selectedSubtitlesTrackId !== null ||
            video.state.selectedExtraSubtitlesTrackId !== null;

        if (subtitlesEnabled) {
            disableSubtitles();
            return;
        }

        const candidates = buildCandidates(player.streamState?.subtitleTrack, true, settings.subtitlesLanguage, settings.secondarySubtitlesLanguage);
        const bestCandidate = resolveBestCandidate(
            candidates,
            video.state.subtitlesTracks,
            video.state.extraSubtitlesTracks,
        );
        if (!bestCandidate) {
            trackSelectionLocked.current = false;
            appliedTrack.current = null;
            streamStateChanged({ subtitlesEnabled: true });
            return;
        }

        bestCandidate.source === 'embedded' ?
            selectEmbeddedTrack(bestCandidate.track)
            :
            selectExtraTrack(bestCandidate.track);
    }, [
        disableSubtitles,
        player.streamState,
        selectEmbeddedTrack,
        selectExtraTrack,
        settings.subtitlesLanguage,
        settings.secondarySubtitlesLanguage,
        streamStateChanged,
        video.state.extraSubtitlesTracks,
        video.state.selectedExtraSubtitlesTrackId,
        video.state.selectedSubtitlesTrackId,
        video.state.subtitlesTracks,
    ]), !menusOpen);

    useShortcut('subtitlesMenu', useCallback(() => {
        closeMenus();
        if (hasTracks) {
            toggleSubtitlesMenu();
        }
    }, [closeMenus, hasTracks, toggleSubtitlesMenu]));

    const menuProps = useMemo(() => ({
        subtitlesLanguage: settings.subtitlesLanguage,
        secondarySubtitlesLanguage: settings.secondarySubtitlesLanguage,
        subtitlesHideOtherLangs: settings.subtitlesHideOtherLangs,
        interfaceLanguage: settings.interfaceLanguage,
        subtitlesTracks: video.state.subtitlesTracks,
        selectedSubtitlesTrackId: video.state.selectedSubtitlesTrackId,
        subtitlesOffset: video.state.subtitlesOffset,
        subtitlesSize: video.state.subtitlesSize,
        extraSubtitlesTracks: extraSubtitleTracks,
        selectedExtraSubtitlesTrackId: video.state.selectedExtraSubtitlesTrackId,
        extraSubtitlesOffset: video.state.extraSubtitlesOffset,
        extraSubtitlesDelay: video.state.selectedExtraSubtitlesTrackId === null ? null : effectiveDelay,
        extraSubtitlesSize: video.state.extraSubtitlesSize,
        assSubtitlesStylingActive: video.state.assSubtitlesStylingActive,
        liveSync,
        onSubtitlesTrackSelected: selectEmbeddedTrack,
        onExtraSubtitlesTrackSelected: selectExtraTrack,
        onSubtitlesOffsetChanged: changeOffset,
        onSubtitlesSizeChanged: changeSize,
        onExtraSubtitlesOffsetChanged: changeOffset,
        onExtraSubtitlesDelayChanged: changeEffectiveDelay,
        onExtraSubtitlesSizeChanged: changeSize,
        onOpenLiveSync: openLiveSync,
        autoSync: canSync ?
            {
                state: autoSyncState,
                onClick: startAutoSync,
            }
            :
            null,
    }), [
        canSync,
        autoSyncState,
        changeEffectiveDelay,
        changeOffset,
        changeSize,
        effectiveDelay,
        extraSubtitleTracks,
        openLiveSync,
        selectEmbeddedTrack,
        selectExtraTrack,
        settings.interfaceLanguage,
        settings.subtitlesLanguage,
        settings.secondarySubtitlesLanguage,
        settings.subtitlesHideOtherLangs,
        liveSync,
        startAutoSync,
        video.state.extraSubtitlesOffset,
        video.state.extraSubtitlesSize,
        video.state.assSubtitlesStylingActive,
        video.state.selectedExtraSubtitlesTrackId,
        video.state.selectedSubtitlesTrackId,
        video.state.subtitlesOffset,
        video.state.subtitlesSize,
        video.state.subtitlesTracks,
    ]);

    const liveSyncMenuProps = useMemo(() => ({
        subtitles: video.state.extraSubtitlesPreview,
        videoTime: video.state.time ?? 0,
        delay: effectiveDelay,
        onDelayChanged: changeEffectiveDelay,
    }), [
        changeEffectiveDelay,
        effectiveDelay,
        video.state.extraSubtitlesPreview,
        video.state.time,
    ]);

    return {
        streamSubtitles,
        allSubtitleTracks: allTracks,
        extraSubtitleTracks,
        selectedExtraSubtitleTrackId: video.state.selectedExtraSubtitlesTrackId,
        subtitlesMenuProps: menuProps,
        liveSyncMenuProps,
        subtitlesLoading: loadingExtraSubtitleId !== null || autoSyncState === 'syncing',
    };
};

export default useSubtitles;
