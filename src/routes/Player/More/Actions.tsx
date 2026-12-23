// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { usePlatform, useToast } from 'stremio/common';
import ensureVideoDownloadUrl from 'stremio/common/ensureVideoDownloadUrl';
import type useDownloads from 'stremio/common/useDownloads';
import Button from 'stremio/components/Button';
import type { VideoController } from '../useVideo';
import type { SubtitleTrack } from '../useSubtitles.types';
import usePlayOnDevice from '../usePlayOnDevice';
import getPlaybackInfoText from './getPlaybackInfoText';
import DownloadOption from './DownloadOption';
import styles from './More.less';

type Props = {
    selected: Player['selected'],
    video: VideoController,
    server: StreamingServer,
    playbackDevices: PlaybackDevice[],
    extraSubtitleTracks: SubtitleTrack[],
    downloads: ReturnType<typeof useDownloads>,
    pip?: { active: boolean, toggle: () => void },
    contextMenu?: boolean,
};

export const useCopy = () => {
    const { t } = useTranslation();
    const toast = useToast();

    return async (container: HTMLElement, text: string, success: string, failure: string) => {
        const owner = container?.ownerDocument.defaultView ?? window;
        try {
            await owner.navigator.clipboard.writeText(text);
            toast.show({ type: 'success', title: success, timeout: 3000 });
        } catch {
            toast.show({ type: 'error', title: t('ERROR'), message: failure, timeout: 3000 });
        }
    };
};

const Actions = ({ selected, video, server, playbackDevices, extraSubtitleTracks, downloads, pip, contextMenu }: Props) => {
    const { t } = useTranslation();
    const platform = usePlatform();
    const copy = useCopy();
    const stream = selected?.stream;
    const { streamingUrl, playOnDevice } = usePlayOnDevice(stream ?? null);
    const links = stream?.deepLinks?.externalPlayer;
    const downloadUrl = ensureVideoDownloadUrl(links?.download, [server.baseUrl, server.remoteUrl, server.selected?.transportUrl]);
    const streamUrl = streamingUrl || downloadUrl;
    const magnet = links?.magnet;
    const track = extraSubtitleTracks.find(({ id }) => id === video.state.selectedExtraSubtitlesTrackId);
    const subtitleUrl = track?.fallbackUrl ?? track?.url;

    const action = (icon: string, label: string, onClick: (container: HTMLElement) => void, key = icon) => (
        <Button key={key} role={'button'} className={styles['action']} onClick={(event) => onClick(event.currentTarget)}>
            <Icon name={icon} />
            <span>{label}</span>
        </Button>
    );

    return (
        <div className={contextMenu ? styles['menu'] : styles['actions']}>
            {pip && action(pip.active ? 'pip-exit' : 'pip-enter',
                t(pip.active ? 'PLAYER_EXIT_PICTURE_IN_PICTURE' : 'PLAYER_PICTURE_IN_PICTURE'), pip.toggle)}
            {streamUrl && action('link', t('CTX_COPY_STREAM_LINK'), (container) =>
                copy(container, streamUrl, t('PLAYER_COPY_STREAM_SUCCESS'), `${t('PLAYER_COPY_STREAM_ERROR')}: ${streamUrl}`))}
            {magnet && action('magnet-link', t('CTX_COPY_MAGNET_LINK'), (container) =>
                copy(container, magnet, t('PLAYER_COPY_MAGNET_LINK_SUCCESS'), `${t('PLAYER_COPY_MAGNET_LINK_ERROR')}: ${magnet}`))}
            {action('details', t('CTX_COPY_PLAYBACK_INFO'), (container) =>
                copy(container, getPlaybackInfoText(platform, server, stream, video), t('PLAYER_COPY_PLAYBACK_INFO_SUCCESS'), t('PLAYER_COPY_PLAYBACK_INFO_ERROR')))}
            {selected && <DownloadOption selected={selected} downloads={downloads} downloadUrl={downloadUrl} />}
            {subtitleUrl && action('subtitles', t('CTX_DOWNLOAD_SUBS'), () => platform.openExternal(subtitleUrl))}
            {streamingUrl && playbackDevices.filter(({ type }) => type === 'external').map(({ id, name }) =>
                action('vlc', t('PLAYER_PLAY_IN', { device: name }), () => playOnDevice(id, video.clock.getSnapshot().time), id)
            )}
        </div>
    );
};

export default Actions;
