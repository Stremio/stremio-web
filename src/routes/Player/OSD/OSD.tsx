// Copyright (C) 2017-2026 Smart code 203358507

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { VolumeTrack, volumeIcon } from '../ControlBar/VolumeSlider';
import { formatRate } from '../ControlBar/SeekBar/formatTime';
import type { VideoController } from '../useVideo';
import styles from './OSD.less';

type Props = {
    video: VideoController,
    boost: boolean,
    tap: { seconds: number } | null,
    onTapEnd: () => void,
    hidden: boolean,
};

const keys = ['volume', 'muted', 'playbackSpeed', 'extraSubtitlesDelay', 'audioDelay', 'videoScale'] as const;
const scales = {
    contain: ['video-scale-fit', 'PLAYER_SCALE_FIT'],
    cover: ['video-scale-crop', 'PLAYER_SCALE_CROP'],
    fill: ['video-scale-stretch', 'PLAYER_SCALE_STRETCH'],
};

const OSD = ({ video: { state, events }, boost, tap, onTapEnd, hidden }: Props) => {
    const { t } = useTranslation();
    const previous = useRef(state);
    const [change, setChange] = useState<{ key: typeof keys[number] } | { key: 'seek', seconds: number } | null>(null);

    useEffect(() => {
        const onSeek = (seconds: number) => setChange({ key: 'seek', seconds });
        events.on('keyboardSeek', onSeek);
        return () => { events.off('keyboardSeek', onSeek); };
    }, [events]);

    useEffect(() => {
        const prev = previous.current;
        previous.current = state;
        if (hidden || tap || prev.stream !== state.stream) {
            setChange(null);
            return;
        }
        const key = keys.find((key) => prev[key] !== null && state[key] !== null && prev[key] !== state[key]);
        if (key) setChange({ key });
    }, [hidden, state, tap]);

    useEffect(() => {
        if (!change && !tap) return;
        const timer = window.setTimeout(() => {
            if (tap) onTapEnd();
            else setChange(null);
        }, tap ? 850 : 1400);
        return () => window.clearTimeout(timer);
    }, [change, onTapEnd, tap]);

    if (hidden || (!tap && !change)) return null;

    let icon;
    let value;
    let label;
    let track;
    const { volume, muted, playbackSpeed, videoScale } = state;
    const seek = tap ?? (change?.key === 'seek' ? change : null);
    if (seek) {
        icon = seek.seconds > 0 ? 'skip-forward' : 'skip-back';
        value = `${seek.seconds > 0 ? '+' : '−'}${Math.abs(seek.seconds)}s`;
    } else if (change?.key === 'volume' || change?.key === 'muted') {
        icon = volumeIcon(volume, muted);
        value = `${Math.round(muted ? 0 : volume ?? 0)}%`;
        track = <div className={styles['track']}><VolumeTrack {...{ volume, muted, boost }} /></div>;
    } else if (change?.key === 'playbackSpeed') {
        icon = 'speed';
        value = formatRate(playbackSpeed ?? 1);
    } else if (change?.key === 'videoScale') {
        const [name, key] = scales[videoScale ?? 'contain'];
        icon = name;
        label = t('VIDEO_SCALE');
        value = t(key);
    } else {
        const audio = change?.key === 'audioDelay';
        const delay = (audio ? state.audioDelay : state.extraSubtitlesDelay) ?? 0;
        icon = audio ? 'audio-tracks' : 'subtitles';
        label = t(audio ? 'STREMIO_TV_PLAYER_AUDIO_DELAY' : 'STREMIO_TV_PLAYER_SUBTITLES_DELAY');
        value = `${delay > 0 ? '+' : ''}${(delay / 1000).toFixed(2)}s`;
    }

    return (
        <div className={classNames(styles['osd'], { [styles['tap']]: tap, [styles['back']]: tap && tap.seconds < 0 })} role={'status'}>
            <Icon name={icon} />
            {label && <span className={styles['label']}>{label}</span>}
            {track}
            <span>{value}</span>
        </div>
    );
};

export default OSD;
