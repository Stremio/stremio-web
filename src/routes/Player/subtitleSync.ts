// Copyright (C) 2017-2026 Smart code 203358507

import type { AutoSyncState, SubtitleTrack, SyncStatus } from './useSubtitles.types';

type SyncTrack = Pick<SubtitleTrack, 'id' | 'subGroup' | 'subGroupOffset'>;

export const isSynced = (track: SyncTrack): boolean => {
    return track.subGroup === 0 || typeof track.subGroupOffset === 'number';
};

const withSync = <T extends SyncTrack>(track: T, sync?: SyncTrack): T => {
    const {
        subGroup: _subGroup,
        subGroupOffset: _subGroupOffset,
        ...rest
    } = track;

    if (sync?.subGroup === null || sync?.subGroup === undefined) {
        return rest as T;
    }

    return {
        ...rest,
        subGroup: sync.subGroup,
        ...(sync.subGroupOffset === null || sync.subGroupOffset === undefined ?
            {}
            :
            { subGroupOffset: sync.subGroupOffset }),
    } as T;
};

export const mergeTracks = <T extends SyncTrack>(tracks: T[], syncedTracks: T[]): T[] => {
    const syncById = new Map(syncedTracks.map((track) => [track.id, track]));

    return tracks.map((track) => withSync(track, syncById.get(track.id)));
};

export const getOffset = (track?: SyncTrack): number | null => {
    return track?.subGroupOffset ?? null;
};

export const formatOffset = (offset: number): string => {
    const seconds = parseFloat((offset / 1000).toFixed(2));

    return `${seconds > 0 ? '+' : ''}${seconds}s`;
};

export const getDelay = (manualDelay: number, track?: SyncTrack): number => {
    return manualDelay + (getOffset(track) ?? 0);
};

export const getStatus = (
    state?: SupporterSubtitles['autoSync'],
): SyncStatus => {
    if (state === null || state === undefined) {
        return 'idle';
    }

    switch (state.result.type) {
        case 'Loading':
            return 'loading';
        case 'Err':
            return 'error';
        case 'Ready':
            return state.result.content.matchedCount > 0 ? 'ready' : 'no_evidence';
    }
};

export const getSyncRank = (track: SyncTrack): number => {
    if (track.subGroup === 0) {
        return 0;
    }

    return getOffset(track) ? 1 : 2;
};

export const findBestTrack = <T extends SyncTrack>(tracks: T[]): T | undefined => {
    return tracks.find((track) => track.subGroup === 0) ?? tracks.find(isSynced);
};

export const getAutoSyncState = (
    ready: boolean,
    status: SyncStatus,
    bestTrack?: SyncTrack,
    suggestedTrack?: SyncTrack,
): AutoSyncState => {
    if (!ready) {
        return 'not-ready';
    }

    switch (status) {
        case 'idle':
            return 'idle';
        case 'loading':
            return 'syncing';
        case 'error':
            return 'error';
        case 'no_evidence':
            return 'no-match';
        case 'ready':
            if (bestTrack) {
                return getOffset(bestTrack) ? 'synced' : 'in-sync';
            }

            return suggestedTrack ? 'other-language' : 'no-match';
    }
};
