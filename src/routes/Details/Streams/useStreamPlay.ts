// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useCore } from 'stremio/core';
import { usePlatform } from 'stremio/common';
import useToast from 'stremio/common/Toast/useToast';

type StreamHref = {
    href: string | null,
    target: '_blank' | undefined,
    download: string | undefined,
    external: boolean,
};

type ResolvedStream = StreamHref & {
    isExternalPlayer: boolean,
    waitsForCallback: boolean,
};

type Options = {
    videoId?: string | null,
    videoReleased?: string | null,
    onPlay?: (stream: Stream) => void,
};

const useStreamPlay = (stream: Stream | null, playerType: Settings['playerType'], { videoId, videoReleased, onPlay }: Options = {}) => {
    const core = useCore();
    const platform = usePlatform();
    const toast = useToast();
    const { t } = useTranslation();
    const deepLinks = stream?.deepLinks;
    const serverOffline = playerType !== null && typeof stream?.infoHash === 'string' && deepLinks?.externalPlayer?.streaming === null;

    const { isExternalPlayer, waitsForCallback, ...streamHref } = useMemo((): ResolvedStream => {
        const externalPlayer = deepLinks?.externalPlayer;
        if (!deepLinks || !externalPlayer) {
            return { href: deepLinks?.player ?? null, target: undefined, download: undefined, external: false, isExternalPlayer: false, waitsForCallback: false };
        }

        if (externalPlayer.web) {
            return { href: externalPlayer.web, target: '_blank', download: undefined, external: true, isExternalPlayer: false, waitsForCallback: false };
        }

        if (externalPlayer.openPlayer) {
            const platformHref = externalPlayer.openPlayer[platform.name as keyof OpenPlayerLinks] || null;
            const href = platformHref || externalPlayer.playlist || null;
            return {
                href,
                target: undefined,
                download: href !== null && href === externalPlayer.playlist ? externalPlayer.fileName ?? undefined : undefined,
                external: false,
                isExternalPlayer: href !== null,
                waitsForCallback: playerType === 'infuse' && platform.shell.active && platformHref !== null,
            };
        }

        return { href: serverOffline ? null : deepLinks.player, target: undefined, download: undefined, external: false, isExternalPlayer: false, waitsForCallback: false };
    }, [deepLinks, platform.name, platform.shell.active, playerType, serverOffline]);

    const play = useCallback(() => {
        if (stream === null) {
            return;
        }

        if (serverOffline) {
            toast.show({ type: 'error', title: t('SETTINGS_SERVER_UNAVAILABLE'), timeout: 4000 });
            return;
        }

        if (isExternalPlayer) {
            if (!waitsForCallback && typeof videoId === 'string') {
                core.transport.dispatch({
                    action: 'MetaDetails',
                    args: {
                        action: 'MarkVideoAsWatched',
                        args: [{ id: videoId, released: videoReleased }, true],
                    },
                });
            }

            core.transport.dispatch({
                action: 'MetaDetails',
                args: {
                    action: 'ExternalPlayerStreamOpened',
                    args: stream,
                },
            });
            toast.show({
                type: 'success',
                title: 'Stream opened in external player',
                timeout: 4000,
            });
        }

        core.transport.analytics({
            event: 'StreamClicked',
            args: { stream },
        });
        onPlay?.(stream);
    }, [core, isExternalPlayer, waitsForCallback, videoId, videoReleased, stream, toast, onPlay, serverOffline, t]);

    return { ...streamHref, play };
};

export default useStreamPlay;
