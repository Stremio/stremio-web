// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Toggle from 'stremio/components/Toggle';
import useMediaQuery from 'stremio/common/useMediaQuery';
import screenSizes from 'stremio/common/screen-sizes.less';
import EpisodePicker from '../EpisodePicker';
import Message from 'stremio/components/Message';
import Panel from '../Panel';
import Placeholder from '../Placeholder';
import { DATE_FORMAT, getMinutesLeft, parseDate } from 'stremio/common/format';
import Search from './Search';
import useOnline from 'stremio/common/useOnline';
import type { DownloadActions } from 'stremio/common/useDownloads';
import DownloadControls from 'stremio/routes/Downloads/DownloadControls';
import { decodeName } from 'stremio/routes/Downloads/format';
import SeasonPicker from 'stremio/components/SeasonPicker';
import VideoRow from 'stremio/components/Video';
import type { Episode } from 'stremio/components/Video';
import useScrollMemory from './useScrollMemory';
import useSeasons from 'stremio/common/useSeasons';
import type { ScrollMemory } from './useScrollMemory';
import styles from './Videos.less';

export type { ScrollMemory };

type Props = {
    hidden: boolean,
    hideSpoilers: boolean,
    openEpisode: (href: string, season: number | null) => void,
    metaItem: MetaItemMetaDetails | null,
    error: boolean,
    libraryItem: LibraryItem | null,
    season: number | null,
    onSeasonSelect: (season: number) => void,
    onToggleNotifications: () => void,
    onMarkVideoWatched: (video: Pick<Video, 'id' | 'released'>, watched: boolean) => void,
    onMarkSeasonWatched: (season: number, watched: boolean) => void,
    onEpisodeSearch: (season: number, episode: number) => void,
    scrollMemoryRef: React.MutableRefObject<ScrollMemory | null>,
    title: DownloadedTitle | null,
    canDownload: boolean,
    downloadActions: DownloadActions,
};

type EpisodeRow = Episode & { download?: DownloadsItem };

const getEpisodes = (metaItem: MetaItemMetaDetails | null, title: DownloadedTitle | null): EpisodeRow[] => {
    const videos = metaItem?.videos ?? [];
    if (!title) {
        return videos;
    }

    const rows: EpisodeRow[] = videos.slice();
    const indexes = new Map(videos.map((video, index) => [video.id, index]));
    title.items.forEach((item) => {
        const index = item.videoId !== null ? indexes.get(item.videoId) : undefined;
        if (index !== undefined && !rows[index].download) {
            rows[index] = { ...videos[index], download: item };
            return;
        }

        const { video } = item;
        rows.push({
            id: item.videoId ?? item.id,
            title: video?.title || decodeName(item.fileName ?? item.id),
            thumbnail: video?.thumbnail ?? null,
            released: video?.released ?? null,
            season: video?.season ?? 0,
            episode: video?.episode ?? undefined,
            watched: item.watched,
            progress: item.playbackProgress,
            download: item,
        });
    });
    return rows;
};

const Videos = ({
    hidden,
    hideSpoilers,
    openEpisode,
    metaItem,
    error,
    libraryItem,
    season,
    onSeasonSelect,
    onToggleNotifications,
    onMarkVideoWatched,
    onMarkSeasonWatched,
    onEpisodeSearch,
    scrollMemoryRef,
    title,
    canDownload,
    downloadActions,
}: Props) => {
    const { t, i18n } = useTranslation();
    const online = useOnline();
    const isMobile = useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);
    const [search, setSearch] = useState('');
    const listRef = useRef<HTMLDivElement>(null);

    const id = metaItem?.id ?? title?.meta.id;
    const episodes = useMemo(() => getEpisodes(metaItem, title), [metaItem, title]);
    const { seasons, selectedSeason, videos, options } = useSeasons(episodes, season, libraryItem);
    const openSelectedEpisode = useCallback((href: string) => openEpisode(href, selectedSeason), [openEpisode, selectedSeason]);

    const datedVideos = useMemo(() => {
        const formatter = new Intl.DateTimeFormat(i18n.language, DATE_FORMAT);
        return videos.map((video) => {
            const released = parseDate(video.released);
            return { video, releasedLabel: released && formatter.format(released) };
        });
    }, [videos, i18n.language]);

    const filteredVideos = useMemo(() => {
        const query = search.toLowerCase();
        return query.length === 0 ?
            datedVideos
            :
            datedVideos.filter(({ video, releasedLabel }) => {
                return video.title?.toLowerCase().includes(query) ||
                    releasedLabel?.toLowerCase().includes(query);
            });
    }, [datedVideos, search]);

    const seasonWatched = useMemo(() => videos.every((video) => video.watched), [videos]);

    const ready = id !== undefined && !error && videos.length > 0;
    const onSelectVideo = useScrollMemory(listRef, scrollMemoryRef, `${id}:${selectedSeason}`, ready && !hidden);

    const showNotifications = metaItem !== null && metaItem.inLibrary && libraryItem !== null && metaItem.videos.length > 0;

    if (id === undefined && !error) {
        return (
            <Panel ariaLabel={t('VIDEOS')} header={<Placeholder variant={'control'} />} hidden={hidden}>
                <Placeholder variant={'videos'} />
            </Panel>
        );
    }

    if (!ready) {
        return (
            <Panel ariaLabel={t('VIDEOS')} hidden={hidden}>
                <EpisodePicker seriesId={metaItem?.id ?? ''} onSubmit={onEpisodeSearch} />
                <Message label={t('ERR_NO_VIDEOS_FOR_META')} />
            </Panel>
        );
    }

    return (
        <Panel
            ariaLabel={t('VIDEOS')}
            header={
                seasons.length > 1 && !hidden ?
                    <SeasonPicker
                        options={options}
                        value={selectedSeason}
                        size={isMobile ? 'large' : 'medium'}
                        onSelect={onSeasonSelect}
                    />
                    :
                    options.length === 1 ?
                        <div className={styles['season']}>{options[0].label}</div>
                        :
                        null
            }
            resetKey={`${id}:${selectedSeason}`}
            hidden={hidden}
        >
            <Search className={styles['search']} value={search} placeholder={t('SEARCH_VIDEOS')} onChange={setSearch} />
            {
                showNotifications ?
                    <Toggle className={styles['notifications']} checked={!libraryItem.state.noNotif} onClick={onToggleNotifications}>
                        {t('DETAIL_RECEIVE_NOTIF_SERIES')}
                    </Toggle>
                    :
                    null
            }
            <div ref={listRef} className={styles['list']}>
                {
                    filteredVideos.map(({ video, releasedLabel }) => (
                        <VideoRow
                            key={video.download?.id ?? video.id}
                            video={video}
                            releasedLabel={releasedLabel}
                            hideSpoilers={hideSpoilers}
                            openEpisode={openSelectedEpisode}
                            selected={video.id === libraryItem?.state.video_id || video.progress > 0}
                            seasonWatched={seasonWatched}
                            minutesLeft={video.download?.playbackTimeLeft ? Math.ceil(video.download.playbackTimeLeft / 60000) : getMinutesLeft(libraryItem, video.id)}
                            download={video.download}
                            dimmed={!online && canDownload && !video.download}
                            onSelect={onSelectVideo}
                            onMarkVideoWatched={onMarkVideoWatched}
                            onMarkSeasonWatched={onMarkSeasonWatched}
                        >
                            {
                                video.download ?
                                    <DownloadControls target={video.download} actions={downloadActions} />
                                    :
                                    null
                            }
                        </VideoRow>
                    ))
                }
            </div>
            {
                filteredVideos.length === 0 ?
                    <Message label={t('SEARCH_NO_RESULTS')} />
                    :
                    null
            }
        </Panel>
    );
};

export default memo(Videos, (previous, next) => previous.hidden && next.hidden);
