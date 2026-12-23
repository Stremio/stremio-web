// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Button from 'stremio/components/Button';
import useNow from 'stremio/common/useNow';
import { useClock } from '../../clock';
import type { PlaybackClock } from '../../types';
import formatTime from './formatTime';
import styles from './SeekBar.less';

type Props = {
    clock: PlaybackClock,
    duration: number | null,
    preview: number | null,
    playbackSpeed: number | null,
    live: boolean,
    paused: boolean | null,
    seekable: boolean,
    onGoLive: () => void,
};

const TimeLabel = ({ clock, duration, preview, playbackSpeed, live, paused, seekable, onGoLive }: Props) => {
    const { t, i18n } = useTranslation();
    const [mode, setMode] = useState<'duration' | 'remaining' | 'end'>('duration');
    const seconds = useClock(clock, (snapshot) => {
        const time = preview ?? snapshot.time;
        if (time === null) return null;
        if (!live) return Math.floor(time / 1000);
        const timing = snapshot.live;
        if (!seekable || !timing || timing.end === null || timing.end - time <= timing.tolerance) return null;
        return Math.floor((timing.end - time) / 1000);
    });
    const speed = playbackSpeed && playbackSpeed > 0 ? playbackSpeed : 1;
    const remaining = duration !== null && seconds !== null ? Math.max(0, duration - seconds * 1000) / speed : null;
    const showEnd = !live && mode === 'end' && remaining !== null;
    const now = useNow(showEnd, 1000);
    const formatter = useMemo(() => new Intl.DateTimeFormat(i18n.language, { hour: 'numeric', minute: '2-digit' }), [i18n.language]);

    if (live) {
        const atLive = seconds === null;
        return (
            <React.Fragment>
                <span className={classNames(styles['time'], styles['elapsed'])}>
                    <span className={styles['reserve']} aria-hidden={'true'}>{`−${formatTime(0)}`}</span>
                    {atLive ? <span className={styles['live']}>{t('PLAYER_LIVE')}</span> : <bdi>{`−${formatTime(seconds * 1000)}`}</bdi>}
                </span>
                <Button role={'button'} className={classNames(styles['go-live'], { [styles['hidden']]: !seekable || (atLive && !paused) })}
                    onClick={onGoLive}>{t('PLAYER_GO_LIVE')}</Button>
            </React.Fragment>
        );
    }

    let label = formatTime(duration);
    if (mode === 'remaining' && remaining !== null) label = `−${formatTime(remaining)}`;
    if (showEnd) label = t('PLAYER_CLOCK_ENDS_AT').replace('%s', formatter.format(now + remaining));

    const cycleMode = () => {
        if (mode === 'duration') setMode('remaining');
        else if (mode === 'remaining' && remaining !== null) setMode('end');
        else setMode('duration');
    };

    return (
        <React.Fragment>
            <span className={classNames(styles['time'], styles['elapsed'])}>
                <span className={styles['reserve']} aria-hidden={'true'}>{formatTime(duration)}</span>
                <bdi>{formatTime(seconds === null ? null : seconds * 1000)}</bdi>
            </span>
            <Button className={classNames(styles['time'], styles['end'])} role={'button'} onClick={cycleMode}>
                <span className={styles['reserve']} aria-hidden={'true'}>{`−${formatTime((duration ?? 0) / Math.min(speed, 1))}`}</span>
                <bdi>{label}</bdi>
            </Button>
        </React.Fragment>
    );
};

export default TimeLabel;
