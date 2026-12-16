// Copyright (C) 2017-2026 Smart code 203358507

type DownloadStatus = 'Running' | 'Paused' | 'Finished' | 'Error';

type DownloadVideo = {
    id: string,
    title: string,
    released: string | null,
    season: number | null,
    episode: number | null,
    thumbnail: string | null,
};

type DownloadsItem = {
    id: string,
    videoId: string | null,
    video: DownloadVideo | null,
    status: DownloadStatus,
    progress: number,
    total: number,
    downloaded: number,
    speed: number,
    error: string | null,
    fileName: string | null,
    createdAt: string | null,
    subtitlesLanguages: string[],
    watched: boolean,
    playbackProgress: number,
    playbackTimeLeft: number,
    deepLinks: StreamDeepLinks | null,
};

type DownloadsTitle = {
    ownerProfileId: string | null,
    images: {
        poster: string | null,
        background: string | null,
        logo: string | null,
    },
    size: number,
    items: DownloadsItem[],
} & (
    { meta: MetaItemPreview, deepLinks: MetaItemDeepLinks } |
    { meta: null, deepLinks: null }
);

type DownloadedTitle = DownloadsTitle & { meta: MetaItemPreview };

type Downloads = {
    titles: DownloadsTitle[],
    loaded: boolean,
    failed: boolean,
};
