// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useLiveRef from 'stremio/common/useLiveRef';
import { useClock } from '../../clock';
import { DELAY_STEP_MS, snapDelay } from '../../delay';
import Stepper from '../../Stepper';
import { useSubtitlePreview } from '../../subtitlePreview';
import type { PlaybackClock, SubtitleCue, SubtitlePreview, SurfaceMode } from '../../types';
import SubtitleLine from './SubtitleLine';
import styles from './LiveSync.less';

type Props = {
    clock: PlaybackClock,
    preview: SubtitlePreview,
    delay: number,
    onDelayChanged: (value: number) => void,
    onBack: () => void,
    surfaceMode: SurfaceMode,
};

const indexCues = (cues: SubtitleCue[]) => {
    let lastEnd = -Infinity;
    const occurrences = new Map<string, number>();
    return cues.slice().sort((a, b) => a.startTime - b.startTime).map(({ startTime, endTime, text }) => {
        lastEnd = Math.max(lastEnd, endTime);
        const identity = `${startTime}:${endTime}:${text}`;
        const occurrence = occurrences.get(identity) ?? 0;
        occurrences.set(identity, occurrence + 1);
        return { id: `${identity}:${occurrence}`, startTime, endTime, lastEnd, text: text.replace(/<[^>]*>/g, '') };
    });
};

const activeKey = (lines: ReturnType<typeof indexCues>, time: number) => {
    let low = 0;
    let high = lines.length;
    while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (lines[mid].startTime <= time) low = mid + 1;
        else high = mid;
    }

    const active: number[] = [];
    for (let i = low - 1; i >= 0 && lines[i].lastEnd >= time; i--) {
        if (lines[i].endTime >= time) active.push(i);
    }
    return active.join(',');
};

const LiveSync = ({ clock, preview, delay, onDelayChanged, onBack, surfaceMode }: Props) => {
    const { t } = useTranslation();
    const cues = useSubtitlePreview(preview);
    const lines = useMemo(() => indexCues(cues), [cues]);
    const key = useClock(clock, ({ time }) => time === null ? '' : activeKey(lines, time - delay));
    const active = useMemo(() => key ? key.split(',').map(Number) : [], [key]);
    const [chosen, setChosen] = useState<number | null>(null);
    const timer = useRef<number>();
    const latest = useLiveRef(onDelayChanged);
    const list = useRef<HTMLDivElement>(null);
    const refs = useRef(new Map<number, HTMLDivElement>());
    const centered = useRef(false);
    const [search, setSearch] = useState('');
    const [index, setIndex] = useState(0);
    const query = search.trim().toLowerCase();
    const matches = useMemo(() => {
        const hits: number[] = [];
        if (query) lines.forEach(({ text }, i) => {
            if (text.toLowerCase().includes(query)) hits.push(i);
        });
        return hits;
    }, [lines, query]);
    const current = matches.length ? index % matches.length : 0;
    const match = matches[current];

    const onRef = useCallback((index: number, element: HTMLDivElement | null) => {
        if (element) refs.current.set(index, element);
        else refs.current.delete(index);
    }, []);

    const onSelect = useCallback((startTime: number) => {
        const { time } = clock.getSnapshot();
        if (time === null) return;
        latest.current(Math.round(time - startTime));
        setChosen(startTime);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setChosen(null), 3000);
    }, [clock, latest]);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    useLayoutEffect(() => {
        if (!lines.length) centered.current = false;
        if (!list.current || centered.current || query || !active.length) return;
        const el = refs.current.get(active[0]);
        if (el) {
            list.current.scrollTop = el.offsetTop + (el.offsetHeight - list.current.clientHeight) / 2;
            centered.current = true;
        }
    }, [active, lines, query]);

    useLayoutEffect(() => {
        const el = refs.current.get(match);
        if (!list.current || !el) return;
        list.current.scrollTo({
            top: el.offsetTop + (el.offsetHeight - list.current.clientHeight) / 2,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
        centered.current = true;
    }, [match, query]);

    const navigate = (event: React.KeyboardEvent) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
            (event.nativeEvent as KeyboardEvent & { spatialNavigationPrevented?: boolean }).spatialNavigationPrevented = true;
            return;
        }
        if (event.key !== 'Enter' || event.nativeEvent.isComposing || !matches.length) return;
        event.preventDefault();
        event.stopPropagation();
        setIndex((current + (event.shiftKey ? -1 : 1) + matches.length) % matches.length);
    };

    return (
        <div className={classNames(styles['live'], styles[surfaceMode])}>
            <header>
                <Button role={'button'} className={styles['back']} aria-label={t('BACK')} onClick={onBack}>
                    <Icon name={'chevron-back'} />
                </Button>
                <h2>{t('SUBTITLES_LIVE_SYNC_SHORT')}</h2>
                <Stepper label={t('DELAY')} value={delay / 1000} step={DELAY_STEP_MS / 1000} accelerate onChange={(seconds) => {
                    const value = Math.round(seconds * 1000);
                    onDelayChanged(snapDelay(value, value - delay));
                }} />
            </header>
            <p>{t('SUBTITLES_LIVE_SYNC_SUBTITLE')}</p>
            <label>
                <Icon name={'search'} />
                <input type={'text'} tabIndex={0} aria-label={t('STREMIO_TV_SEARCH_BUTTON')} placeholder={t('STREMIO_TV_SEARCH_BUTTON')}
                    value={search} onKeyDown={navigate} onChange={(event) => {
                        setSearch(event.currentTarget.value);
                        setIndex(0);
                    }} />
                {query && <span>{`(${matches.length ? current + 1 : 0}/${matches.length})`}</span>}
            </label>
            <div className={styles['list']} ref={list}>
                {!lines.length && <p>{t('SEARCH_NO_RESULTS')}</p>}
                {lines.map(({ id, text, startTime }, i) => (
                    <SubtitleLine key={id} index={i} startTime={startTime} text={text}
                        selected={chosen === startTime} active={active.includes(i)} match={match === i}
                        query={query} onSelect={onSelect} onRef={onRef} />
                ))}
            </div>
        </div>
    );
};

export default LiveSync;
