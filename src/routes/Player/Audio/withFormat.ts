// Copyright (C) 2017-2026 Smart code 203358507

import { languages } from 'stremio/common';

const CODECS: Record<string, string> = { ac3: 'Dolby Digital', eac3: 'Dolby Digital Plus', truehd: 'Dolby TrueHD', opus: 'Opus', vorbis: 'Vorbis' };
const CHANNELS: Record<number, string> = { 1: '1.0', 2: '2.0', 6: '5.1', 8: '7.1' };
const CODEC_IN_TITLE = /\bdd|dolby|ac-?3|dts|truehd|aac|flac|opus|mp3|pcm/i;
const CHANNELS_IN_TITLE = /\d\.\d|\b(mono|stereo)\b/i;

const withFormat = (track: AudioTrack): AudioTrack => {
    const { label, lang, codec, channels } = track;
    if (!codec) return track;

    const language = languages.find(lang);
    const title = [lang, language?.name, language?.local].includes(label) ? '' : label;
    const format = [
        !CODEC_IN_TITLE.test(title) && (CODECS[codec] ?? codec.split('_')[0].toUpperCase()),
        !CHANNELS_IN_TITLE.test(title) && channels && CHANNELS[channels],
    ].filter(Boolean).join(' ');
    return { ...track, label: [title, format].filter(Boolean).join(' · ') };
};

export default withFormat;
