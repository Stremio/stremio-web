// Copyright (C) 2017-2026 Smart code 203358507

import type { PlaybackClock, SubtitlePreview } from './types';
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
    menusOpen: boolean,
    routeFocused: boolean,
    closeMenus: () => void,
    closeSubtitlesMenu: () => void,
    toggleSubtitlesMenu: () => void,
    closeButtonsMenu: () => void,
    openLiveSyncMenu: () => void,
};

export type SyncStatus = 'idle' | 'loading' | 'ready' | 'no_evidence' | 'error';

export type AutoSyncState = 'preparing' | 'idle' | 'syncing' | 'synced' | 'in-sync' | 'no-match' | 'error';

export type LiveSyncState = 'ready' | 'preparing' | 'disabled';

export type AutoSyncMenuProps = {
    state: AutoSyncState,
    onClick: () => void,
};

type SubtitlesMenuProps = {
    subtitlesLanguage: string | null,
    secondarySubtitlesLanguage: string | null,
    subtitlesHideOtherLangs: boolean,
    interfaceLanguage: string,
    subtitlesTracks: SubtitleTrack[],
    selectedSubtitlesTrackId: string | null,
    subtitlesOffset: number | null,
    subtitlesSize: number | null,
    extraSubtitlesTracks: SubtitleTrack[],
    selectedExtraSubtitlesTrackId: string | null,
    extraSubtitlesOffset: number | null,
    extraSubtitlesDelay: number | null,
    extraSubtitlesSize: number | null,
    assSubtitlesStylingActive: boolean,
    liveSync: LiveSyncState | null,
    onSubtitlesTrackSelected: (track: SubtitleTrack | null) => void,
    onExtraSubtitlesTrackSelected: (track: SubtitleTrack | null) => void,
    onSubtitlesOffsetChanged: (offset: number) => void,
    onSubtitlesSizeChanged: (size: number) => void,
    onExtraSubtitlesOffsetChanged: (offset: number) => void,
    onExtraSubtitlesDelayChanged: (delay: number) => void,
    onExtraSubtitlesSizeChanged: (size: number) => void,
    onOpenLiveSync: () => void,
    autoSync: AutoSyncMenuProps | null,
};

type LiveSyncMenuProps = {
    preview: SubtitlePreview,
    clock: PlaybackClock,
    delay: number,
    onDelayChanged: (delay: number) => void,
};

export type UseSubtitlesResult = {
    streamSubtitles: SubtitleTrack[],
    allSubtitleTracks: SubtitleTrack[],
    extraSubtitleTracks: SubtitleTrack[],
    selectedExtraSubtitleTrackId: string | null,
    subtitlesMenuProps: SubtitlesMenuProps,
    liveSyncMenuProps: LiveSyncMenuProps,
    subtitlesLoading: boolean,
};
