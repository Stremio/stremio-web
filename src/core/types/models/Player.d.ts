type LibraryItemPlayer = Pick<LibraryItem, '_id'> & {
    state: Pick<LibraryItemState, 'timeOffset' | 'video_id'>,
};

type VideoPlayer = Video & {
    upcoming: boolean,
    watched: boolean,
    scheduled: boolean,
    deepLinks: VideoDeepLinks,
};

type MetaItemPlayer = MetaItemPreview & {
    videos: VideoPlayer[],
};

type SelectedStream = Stream & {
    deepLinks: StreamDeepLinks,
    subtitles?: Subtitle[],
};

type Subtitle = {
    id: string,
    addonSubtitleId?: string,
    lang: string,
    origin?: string,
    url?: string | null,
    fallbackUrl?: string | null,
    label?: string | null,
    releaseLabel?: string | null,
    subGroup?: number | null,
    subGroupOffset?: number | null,
};

type SupporterSubtitles = {
    ready: boolean,
    autoSync: {
        requestId: number,
        result: Loadable<{
            matchedCount: number,
            offsetCount: number,
            matchedOffsetMs?: number,
        }>,
    } | null,
};

type SupporterSubtitlesAutoSyncArgs = {
    subtitlesLanguage?: string,
    subtitlesDisabled?: boolean,
    addonTransportUrl?: string,
    subtitleId?: string,
    subtitleUrl?: string,
    subtitleBody?: string,
};

type SeriesInfo = {
    episode: number,
    season: number,
};

type IntroOutro = {
    intro: {
        from: number,
        to: number,
        duration: number | null,
    },
    outro: number,
};

type SubtitlesTrackState = {
    id: string,
    embedded: boolean,
    language?: string,
};

type AudioTrackState = {
    id: string,
    language?: string,
};

type VideoScale = 'contain' | 'cover' | 'fill';

type StreamState = {
    subtitleTrack?: SubtitlesTrackState | null,
    subtitlesEnabled?: boolean,
    subtitleDelay?: number,
    subtitleSize?: number,
    subtitleOffset?: number,
    audioTrack?: AudioTrackState,
    playbackSpeed?: number,
    videoScale?: VideoScale,
};

type Player = {
    addon: Addon | null,
    introOutro: IntroOutro | null,
    libraryItem: LibraryItemPlayer | null,
    metaItem: Loadable<MetaItemPlayer> | null,
    nextVideo: VideoPlayer | null,
    supporterSubtitles: SupporterSubtitles,
    selected: {
        stream: SelectedStream,
        metaRequest: ResourceRequest,
        streamRequest: ResourceRequest,
        subtitlesPath: ResourceRequestPath | null,
    } | null,
    stream: Loadable<SelectedStream> | null,
    seriesInfo: SeriesInfo | null,
    streamState: StreamState | null,
    subtitles: Subtitle[],
    title: string | null,
};
