// Copyright (C) 2017-2026 Smart code 203358507

import Bowser from 'bowser';

type PlaybackInfo = {
    converted: boolean,
    container: string | null,
    tracks: {
        track: 'video' | 'audio',
        codec: string,
        width?: number | null,
        height?: number | null,
        channels?: number | null,
    }[],
};

type Video = {
    containerRef: React.RefObject<HTMLElement>,
    state: {
        manifest: { name: string } | null,
        playbackInfo: PlaybackInfo | null,
        lastError: { code?: number, message: string, playbackInfo: PlaybackInfo | null } | null,
    },
};

const getSource = (stream: Stream) => {
    if (stream.ytId) return 'YouTube';
    if (stream.infoHash || stream.url?.startsWith('magnet:')) return 'torrent';
    if (stream.url?.startsWith('file:')) return 'local file';
    if (stream.url) return new URL(stream.url).pathname.endsWith('/downloader/stream') ? 'downloaded file' : 'direct link';
    if ('nzbUrl' in stream || 'nzbUrls' in stream) return 'Usenet';
    return Object.keys(stream).some((key) => key.endsWith('Urls')) ? 'archive' : null;
};

const getPlaybackInfoText = ({ name, shell }: { name: string, shell: Shell }, { settings }: StreamingServer, stream: Stream | undefined, { containerRef, state }: Video) => {
    const { manifest, lastError } = state;
    const playbackInfo = state.playbackInfo ?? lastError?.playbackInfo;
    const browser = Bowser.getParser(navigator.userAgent).getBrowser();
    const videoTrack = playbackInfo?.tracks.find(({ track }) => track === 'video');
    const audioTracks = playbackInfo?.tracks.filter(({ track }) => track === 'audio');
    const videoElement = containerRef.current?.querySelector('video');
    const width = videoTrack?.width ?? videoElement?.videoWidth;
    const height = videoTrack?.height ?? videoElement?.videoHeight;

    return [
        ['App', `${process.env.VERSION} ${shell.active ? 'desktop' : 'web'}`],
        ['Shell', shell.state.version],
        ['System', name],
        ['Browser', browser.name && `${browser.name} ${browser.version}`],
        ['Streaming server', settings?.type === 'Ready' ? settings.content.serverVersion : settings?.type === 'Err' && 'unavailable'],
        ['Source', stream && getSource(stream)],
        ['Playback', playbackInfo && (playbackInfo.converted ? 'converted by streaming server' : 'direct')],
        ['Container', playbackInfo?.container],
        ['Video codec', videoTrack?.codec],
        ['Audio codec', audioTracks?.map(({ codec, channels }) => channels ? `${codec} ${channels}ch` : codec).join(', ')],
        ['Resolution', width && `${width}x${height}`],
        ['Player', manifest?.name.split('With')[0]],
        ['Error', lastError && [lastError.code, lastError.message].filter(Boolean).join(' ')],
    ].filter(([, value]) => value && value !== 'unknown').map((line) => line.join(': ')).join('\n');
};

export default getPlaybackInfoText;
