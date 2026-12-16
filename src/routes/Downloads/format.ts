// Copyright (C) 2017-2026 Smart code 203358507

import bytes from 'bytes';

const ACTIVE_STATUSES: Exclude<DownloadStatus, 'Finished'>[] = ['Running', 'Error', 'Paused'];

const formatSize = (value: number) => bytes(value, { unitSeparator: ' ', decimalPlaces: 1 }) ?? '';

const getTotalSize = (titles: DownloadsTitle[]) => titles.reduce((sum, { size }) => sum + size, 0);

const getTransferState = (items: DownloadsItem[]) => {
    if (items.length === 1) {
        const { status, progress } = items[0];
        return status === 'Finished' ? null : { status, progress };
    }

    const pending = items.filter(({ status }) => status !== 'Finished');
    const status = ACTIVE_STATUSES.find((status) => pending.some((item) => item.status === status));
    if (status === undefined) {
        return null;
    }

    const total = pending.reduce((sum, item) => sum + item.total, 0);
    const downloaded = pending.reduce((sum, item) => sum + item.downloaded, 0);
    return { status, progress: total > 0 ? downloaded / total * 100 : 0 };
};

const getResumeItem = (items: DownloadsItem[]) => {
    const finished = items.filter((item) => item.status === 'Finished' && item.deepLinks !== null);
    return finished.find((item) => item.playbackProgress > 0) ?? finished.find((item) => !item.watched) ?? finished[0] ?? null;
};

const hasEpisodes = (title: DownloadedTitle) => title.meta.type === 'series' || title.items.some(({ video }) => typeof video?.episode === 'number') || title.items.length > 1;

const getEpisodeCode = ({ season, episode, title }: DownloadVideo) => season !== null && episode !== null ? `S${season}E${episode}` : title;

const decodeName = (name: string) => {
    try {
        return decodeURIComponent(name);
    } catch {
        return name;
    }
};

const getDownloadName = (item: DownloadsItem) => {
    if (item.video && typeof item.video.episode === 'number') {
        return [getEpisodeCode(item.video), item.video.title].filter(Boolean).join(' · ');
    }
    return item.video?.title || decodeName(item.fileName ?? item.videoId ?? item.id);
};

export { formatSize, getTotalSize, getTransferState, getResumeItem, hasEpisodes, getEpisodeCode, getDownloadName, decodeName };
