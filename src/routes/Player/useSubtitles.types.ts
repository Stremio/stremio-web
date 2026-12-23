// Copyright (C) 2017-2026 Smart code 203358507

import type { VideoController } from './useVideo';

export type SubtitleTrack = {
    id: string,
    addonSubtitleId?: string | null,
    lang: string,
    label?: string | null,
    origin?: string,
    url?: string | null,
    fallbackUrl?: string | null,
    embedded?: boolean,
    local?: boolean,
    exclusive?: boolean,
    ass?: boolean,
    buffer?: ArrayBuffer,
    subGroup?: number | null,
    subGroupOffset?: number | null,
};

export type SubtitleSource = 'embedded' | 'external';

export type UseSubtitlesArgs = {
    player: Player,
    video: VideoController,
    settings: Settings,
    addons: Addon[],
    hasPremium: boolean,
    streamStateChanged: (state: Partial<StreamState>) => void,
    syncSubtitles: (args: SupporterSubtitlesAutoSyncArgs) => void,
    shortcutsEnabled: boolean,
};

export type SyncStatus = 'idle' | 'loading' | 'ready' | 'no_evidence' | 'error';

export type AutoSyncState = 'preparing' | 'idle' | 'syncing' | 'synced' | 'in-sync' | 'no-match' | 'error';

export type LiveSyncState = 'ready' | 'preparing' | 'disabled';

export type AutoSyncMenuProps = {
    state: AutoSyncState,
    onClick: () => void,
};

export type UseSubtitlesResult = {
    streamSubtitles: SubtitleTrack[],
    allSubtitleTracks: SubtitleTrack[],
    extraSubtitleTracks: SubtitleTrack[],
    selectedTrack?: SubtitleTrack,
    selectTrack: (track: SubtitleTrack | null) => void,
    delay: number,
    changeDelay: (value: number) => void,
    autoSync: AutoSyncMenuProps | null,
    alternativeTrack?: SubtitleTrack,
    liveSync: LiveSyncState | null,
    subtitlesLoading: boolean,
};
