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
import SeasonPicker from 'stremio/components/SeasonPicker';
import VideoRow from 'stremio/components/Video';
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
    downloadItems: Map<string, DownloadsItem>,
    canDownload: boolean,
    onToggleDownload: (item: DownloadsItem) => void,
};

const NO_VIDEOS: Video[] = [];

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
    downloadItems,
    canDownload,
    onToggleDownload,
}: Props) => {
    const { t, i18n } = useTranslation();
    const online = useOnline();
    const isMobile = useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);
    const [search, setSearch] = useState('');
    const listRef = useRef<HTMLDivElement>(null);

    const { seasons, selectedSeason, videos, options } = useSeasons(metaItem?.videos ?? NO_VIDEOS, season, libraryItem);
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

    const ready = metaItem !== null && !error && videos.length > 0;
    const onSelectVideo = useScrollMemory(listRef, scrollMemoryRef, `${metaItem?.id}:${selectedSeason}`, ready && !hidden);

    const showNotifications = metaItem !== null && metaItem.inLibrary && libraryItem !== null && metaItem.videos.length > 0;

    if (metaItem === null && !error) {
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
            resetKey={`${metaItem.id}:${selectedSeason}`}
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
                            key={video.id}
                            video={video}
                            releasedLabel={releasedLabel}
                            hideSpoilers={hideSpoilers}
                            openEpisode={openSelectedEpisode}
                            selected={video.id === libraryItem?.state.video_id}
                            seasonWatched={seasonWatched}
                            minutesLeft={getMinutesLeft(libraryItem, video.id)}
                            download={downloadItems.get(video.id)}
                            dimmed={!online && canDownload && downloadItems.get(video.id)?.status !== 'Finished'}
                            onSelect={onSelectVideo}
                            onToggleDownload={onToggleDownload}
                            onMarkVideoWatched={onMarkVideoWatched}
                            onMarkSeasonWatched={onMarkSeasonWatched}
                        />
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
