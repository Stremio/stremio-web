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
    lang: string,
    origin?: string,
    url?: string | null,
    fallbackUrl?: string | null,
    label?: string | null,
    subGroup?: number | null,
    subGroupOffset?: number | null,
};

type SupporterSubtitlesLoadable<T> =
    { type: 'Loading' } |
    { type: 'Ready', content: T } |
    { type: 'Err', content: LoadableError };

type SupporterSubtitles = {
    autoSync: {
        requestKey: string,
        result: SupporterSubtitlesLoadable<{
            matchedCount: number,
            offsetCount: number,
        }>,
    } | null,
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
        subtitlesPath: ResourceRequestPath,
    } | null,
    stream: Loadable<SelectedStream> | null,
    seriesInfo: SeriesInfo | null,
    streamState: StreamState | null,
    subtitles: Subtitle[],
    title: string | null,
};
