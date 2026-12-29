// Copyright (C) 2017-2026 Smart code 203358507

import { CONSTANTS, languages } from 'stremio/common';
import { formatOffset, getOffset } from './subtitleSync';
import type { SubtitleSource, SubtitleTrack } from './useSubtitles.types';

const OPEN_SUBTITLES_ADDON_ID = 'org.stremio.opensubtitlesv3';

export const withFallbackLabels = (tracks?: SubtitleTrack[] | null): SubtitleTrack[] => {
    if (!Array.isArray(tracks)) {
        return [];
    }

    return tracks.map((track) => ({
        ...track,
        label: track.label || track.url || '',
    }));
};

export const findSubtitlesAddon = (addons: Addon[], trackId: string) => {
    return addons.find((addon) => trackId.startsWith(`${addon.transportUrl}_`));
};

export const isOpenSubtitles = (addon: Addon) => {
    return addon.manifest.id === OPEN_SUBTITLES_ADDON_ID && addon.flags.official;
};

export const providesSubtitles = (addon: Addon) => {
    return addon.manifest.resources?.some((resource) => {
        return (typeof resource === 'string' ? resource : resource.name) === 'subtitles';
    }) ?? false;
};

export const formatSyncedMessage = (track: SubtitleTrack) => {
    const language = track.local && track.label ? track.label : languages.label(track.lang);
    const offset = getOffset(track);

    return offset ? `${language} · ${formatOffset(offset)}` : language;
};

export const findTrackById = (tracks: SubtitleTrack[], id?: string | null) => {
    if (!id) {
        return undefined;
    }

    return tracks.find((track) => track.id === id);
};

export const normalizeLanguage = (language?: string | null) => {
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

export const buildCandidates = (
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

    languagesOrder.forEach((language) => {
        sources.forEach((source) => candidates.push({ source, language }));
    });

    return candidates;
};

export const resolveBestCandidate = (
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

export const findCandidateRank = (
    candidates: SubtitleCandidate[],
    source: SubtitleSource,
    track: SubtitleTrack,
) => {
    return candidates.findIndex((candidate) => candidateMatchesTrack(candidate, source, track));
};
