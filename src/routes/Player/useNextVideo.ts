// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { toPath, useGoBack } from 'stremio-router';
import useOnline from 'stremio/common/useOnline';
import type useDownloads from 'stremio/common/useDownloads';
import type { PlayerController } from './usePlayer';
import type { VideoController } from './useVideo';

type Options = Pick<PlayerController, 'player' | 'ended' | 'nextVideo'> & {
    events: VideoController['events'],
    downloads: Pick<ReturnType<typeof useDownloads>, 'itemsByVideoId' | 'titlesByMetaId'>,
    id?: string,
    bingeWatching: boolean,
    cancelKeyboardSeek: () => void,
    closeIntroOutroPopup: () => void,
};

const useNextVideo = ({ player, events, ended, nextVideo, downloads, id, bingeWatching, cancelKeyboardSeek, closeIntroOutroPopup }: Options) => {
    const navigate = useNavigate();
    const goBack = useGoBack();
    const online = useOnline();
    const { itemsByVideoId, titlesByMetaId } = downloads;
    const upcoming = player.nextVideo;
    const isEpg = player.live !== null;

    const handleNextVideoNavigation = useCallback((deepLinks: VideoDeepLinks) => {
        const link = deepLinks.player || deepLinks.metaDetailsStreams;
        if (link) navigate(toPath(link), { replace: true });
    }, [navigate]);

    const onNextVideoRequested = useCallback(() => {
        if (isEpg || !upcoming) return;
        closeIntroOutroPopup();
        cancelKeyboardSeek();
        nextVideo();
        handleNextVideoNavigation(upcoming.deepLinks);
    }, [isEpg, upcoming, closeIntroOutroPopup, cancelKeyboardSeek, nextVideo, handleNextVideoNavigation]);

    useEffect(() => {
        const onEnded = () => {
            ended();
            if (isEpg) return;
            if (!upcoming) {
                goBack();
                return;
            }

            nextVideo();
            const canContinue = online || !id || !titlesByMetaId.has(id) || itemsByVideoId.get(upcoming.id)?.status === 'Finished';
            if (bingeWatching && canContinue) {
                handleNextVideoNavigation(upcoming.deepLinks);
            } else {
                goBack();
            }
        };
        events.on('ended', onEnded);
        return () => { events.off('ended', onEnded); };
    }, [bingeWatching, ended, events, goBack, handleNextVideoNavigation, id, isEpg, itemsByVideoId, nextVideo, online, titlesByMetaId, upcoming]);

    return onNextVideoRequested;
};

export default useNextVideo;
