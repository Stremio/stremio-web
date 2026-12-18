// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useModelState, useProfile } from 'stremio/common';
import type { PrimaryAction } from './Actions';
import useStreamPlay from './Streams/useStreamPlay';
import useEpisodeNavigation from './useEpisodeNavigation';
import { getEpisodeLabel, getMinutesLeft } from 'stremio/common/format';
import { getEpisodeCode } from 'stremio/routes/Downloads/format';

type ContinueWatchingPreview = {
    items: { _id: string, state: { videoId: string | null }, deepLinks: LibraryItemDeepLinks }[],
};

const usePrimaryAction = (metaItem: MetaItemMetaDetails | null, video: Video | null, libraryItem: LibraryItem | null, streams: MetaDetails['streams'], canMarkWatched: boolean, selectedSeason: number | null, local: DownloadsItem | null): PrimaryAction | null => {
    const { t } = useTranslation();
    const profile = useProfile();
    const continueWatching = useModelState({ model: 'continue_watching_preview', action: null }) as ContinueWatchingPreview;
    const resumeHref = useMemo(() => {
        return profile.settings.playerType === null ?
            continueWatching.items.find((item) => item._id === metaItem?.id && item.state.videoId === libraryItem?.state.video_id)?.deepLinks.player ?? null
            :
            null;
    }, [profile.settings.playerType, continueWatching.items, metaItem?.id, libraryItem?.state.video_id]);
    const lastUsed = useMemo(() => {
        return video !== null ?
            streams
                .flatMap((resource) => resource.content.type === 'Ready' ? resource.content.content : [])
                .find((stream) => stream.lastUsed === true) ?? null
            :
            null;
    }, [video, streams]);
    const { href, target, download, play } = useStreamPlay(lastUsed, profile.settings.playerType, { videoId: video?.id, videoReleased: video?.released, canMarkWatched });
    const { openEpisode } = useEpisodeNavigation();

    return useMemo(() => {
        const current = metaItem?.videos.find((video) => video.id === libraryItem?.state.video_id) ?? null;
        const minutes = current !== null ? getMinutesLeft(libraryItem, current.id) : null;
        const resumeAnotherEpisode = video === null && minutes !== null && current?.id !== local?.videoId;
        if (local?.status === 'Finished' && local.deepLinks !== null && !resumeAnotherEpisode) {
            const label = t(local.playbackProgress > 0 ? 'LIBRARY_RESUME' : 'LIBRARY_PLAY');
            return {
                label: typeof local.video?.episode === 'number' ? `${label} ${getEpisodeCode(local.video)}` : label,
                sublabel: local.playbackTimeLeft > 0 ? t('CONTINUE_WATCHING_TIME_LEFT', { minutes: Math.ceil(local.playbackTimeLeft / 60000) }) : null,
                href: local.deepLinks.player,
            };
        }

        if (metaItem === null) {
            return null;
        }

        if (video !== null) {
            const minutes = getMinutesLeft(libraryItem, video.id);
            if (minutes === null || lastUsed === null) {
                return null;
            }

            return {
                label: t('LIBRARY_RESUME'),
                sublabel: t('CONTINUE_WATCHING_TIME_LEFT', { minutes }),
                href,
                target,
                download,
                onClick: play,
            };
        }

        if (current === null || minutes === null || typeof current.deepLinks.metaDetailsStreams !== 'string') {
            return null;
        }

        const episode = getEpisodeLabel(current);
        const fromSeason = selectedSeason ?? (current.season || null);
        return {
            label: episode !== null ? `${t('LIBRARY_RESUME')} ${episode}` : t('LIBRARY_RESUME'),
            sublabel: t('CONTINUE_WATCHING_TIME_LEFT', { minutes }),
            href: resumeHref,
            onClick: resumeHref === null ? () => openEpisode(current.deepLinks.metaDetailsStreams, fromSeason) : undefined,
        };
    }, [local, metaItem, video, libraryItem, lastUsed, href, target, download, play, resumeHref, openEpisode, selectedSeason, t]);
};

export default usePrimaryAction;
