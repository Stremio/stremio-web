// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { findChapterIndex } from '../../chapters';
import { useSlider } from '../../Slider';
import type { Chapter, PlaybackClock, SurfaceMode } from '../../types';
import { getSeekRange } from '../../useSeek';
import type { VideoController } from '../../useVideo';
import formatTime from './formatTime';
import TimeLabel from './TimeLabel';
import styles from './SeekBar.less';

type Props = {
    video: VideoController,
    introOutro: IntroOutro | null,
    keyboardSeekTime: number | null,
    live: boolean,
    seekable: boolean,
    surfaceMode: SurfaceMode,
    compact: boolean,
    panelOpen: boolean,
    onSeek: (time: number) => void,
    onStepSeek: (direction: number, short: boolean) => void,
    onWake: () => void,
    onPlay: () => void,
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));

const segmentsFor = (chapters: Chapter[], duration: number | null, markers: IntroOutro | null) => {
    const end = duration && Number.isFinite(duration) && duration > 0 ? duration : 1;
    const starts = chapters.map(({ time }) => time).filter((time) => time > 0 && time < end);
    const intro = markers?.intro;
    const outro = markers?.outro;
    return [0, ...starts].map((start, index) => {
        const stop = starts[index] ?? end;
        const span = stop - start;
        const regions = [];
        if (intro && intro.to > start && intro.from < stop && intro.from < intro.to) {
            regions.push({ left: clamp((intro.from - start) / span), right: clamp((stop - intro.to) / span) });
        }
        if (outro && outro > 0 && outro < stop) regions.push({ left: clamp((outro - start) / span), right: 0 });
        return { start: start / end, span: span / end, regions };
    });
};

type HoverProps = {
    bar: React.RefObject<HTMLDivElement>,
    clock: PlaybackClock,
    chapters: Chapter[],
    duration: number | null,
    live: boolean,
};

const HoverTime = ({ bar, clock, duration, chapters, live }: HoverProps) => {
    const { t } = useTranslation();
    const [hover, setHover] = useState<{ index: number, label: string } | null>(null);

    useLayoutEffect(() => {
        const element = bar.current;
        const owner = element?.ownerDocument.defaultView;
        if (!element || !owner || owner.matchMedia('(hover: none)').matches) return;

        let frame: number | null = null;
        let x = 0;
        let hot: HTMLElement | null = null;
        const clear = () => {
            if (frame !== null) owner.cancelAnimationFrame(frame);
            frame = null;
            hot?.removeAttribute('data-hot');
            hot = null;
            element.removeAttribute('data-hover');
            setHover(null);
        };
        const update = () => {
            frame = null;
            const snapshot = clock.getSnapshot();
            const range = getSeekRange(snapshot, duration, live);
            const { left, width } = element.getBoundingClientRect();
            if (!range || !width) return clear();
            const ratio = clamp((x - left) / width);
            const time = range.start + ratio * (range.end - range.start);
            const index = findChapterIndex(chapters, time);
            const position = chapters[0]?.time === 0 ? index : index + 1;
            const segment = element.querySelectorAll<HTMLElement>(`.${styles['segment']}`)[position];
            if (hot !== segment) {
                hot?.removeAttribute('data-hot');
                hot = segment;
                hot?.setAttribute('data-hot', '');
            }
            element.setAttribute('data-hover', '');
            element.style.setProperty('--hover-time', String(ratio));
            element.style.setProperty('--bar-width', `${element.clientWidth}px`);
            let label = formatTime(time);
            if (snapshot.live) {
                const delay = range.end - time;
                label = delay <= snapshot.live.tolerance ? t('PLAYER_LIVE') : `−${formatTime(delay)}`;
            }
            setHover((prev) => prev?.index === index && prev.label === label ? prev : { index, label });
        };
        const move = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return;
            x = event.clientX;
            if (frame === null) frame = owner.requestAnimationFrame(update);
        };
        element.addEventListener('pointermove', move);
        element.addEventListener('pointerleave', clear);
        element.addEventListener('pointercancel', clear);
        owner.addEventListener('blur', clear);
        return () => {
            clear();
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', clear);
            element.removeEventListener('pointercancel', clear);
            owner.removeEventListener('blur', clear);
        };
    }, [bar, chapters, clock, duration, live, t]);

    if (!hover) return null;
    return (
        <span className={styles['tooltip']} aria-hidden={'true'}>
            {hover.index >= 0 && <span>{chapters[hover.index]?.title ?? t('PLAYER_CHAPTER').replace('%s', String(hover.index + 1))}</span>}
            <b>{hover.label}</b>
        </span>
    );
};

const NO_CHAPTERS: Chapter[] = [];
const REPEAT_THROTTLE_MS = 130;

const SeekBar = ({ video, keyboardSeekTime, introOutro, live, seekable, surfaceMode, compact, panelOpen, onSeek, onStepSeek, onWake, onPlay }: Props) => {
    const { t } = useTranslation();
    const { clock, state } = video;
    const { duration, playbackSpeed, paused } = state;
    const chapters = live ? NO_CHAPTERS : state.chapters;
    const segments = useMemo(() => segmentsFor(chapters, duration, live ? null : introOutro), [chapters, duration, introOutro, live]);
    const bar = useRef<HTMLDivElement>(null);
    const lastRepeat = useRef(0);
    const [dragTime, setDragTime] = useState<number | null>(null);
    const preview = dragTime ?? keyboardSeekTime;

    const target = (ratio: number) => {
        const range = getSeekRange(clock.getSnapshot(), duration, live);
        return range ? range.start + ratio * (range.end - range.start) : null;
    };
    const slider = useSlider({
        label: t('PLAYER_PLAYBACK_POSITION'),
        min: 0, max: 1, value: 0, keyboard: false, disabled: !seekable,
        onChange: (ratio) => setDragTime(target(ratio)),
        onCommit: (ratio) => {
            const time = target(ratio);
            if (time !== null) onSeek(time);
            setDragTime(null);
        },
        onCancel: () => setDragTime(null),
    });

    useLayoutEffect(() => {
        const element = bar.current;
        if (!element) return;
        const update = () => {
            const snapshot = clock.getSnapshot();
            const range = getSeekRange(snapshot, duration, live);
            let time = live ? 1 : 0;
            let buffered = 0;
            if (range) {
                const current = preview ?? range.time;
                const span = range.end - range.start;
                const atLive = snapshot.live && range.end - current <= snapshot.live.tolerance;
                time = atLive ? 1 : clamp((current - range.start) / span);
                if (!live && snapshot.buffered !== null) buffered = clamp((snapshot.buffered - range.start) / span);
                const label = live ? `−${formatTime(range.end - current)}` : formatTime(current);
                element.setAttribute('aria-valuetext', atLive ? t('PLAYER_LIVE') : label);
            } else {
                element.removeAttribute('aria-valuetext');
            }
            element.setAttribute('aria-valuenow', String(time));
            element.style.setProperty('--time', String(time));
            element.style.setProperty('--buffered', String(buffered));
        };
        update();
        return clock.subscribe(update);
    }, [clock, duration, live, preview, t]);

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (!seekable || event.ctrlKey || event.metaKey || event.altKey ||
            document.querySelector('[data-shortcuts-modal], [data-gamepad-modal]')) return;
        let step = 0;
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') step = 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') step = -1;
        if (step !== 0) {
            event.preventDefault();
            event.stopPropagation();
            (event.nativeEvent as KeyboardEvent & { spatialNavigationPrevented?: boolean }).spatialNavigationPrevented = true;
            if (event.repeat) {
                const now = Date.now();
                if (now - lastRepeat.current < REPEAT_THROTTLE_MS) return;
                lastRepeat.current = now;
            }
            onStepSeek(step, event.shiftKey);
            return;
        }
        if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            event.stopPropagation();
            (event.nativeEvent as KeyboardEvent & { spatialNavigationPrevented?: boolean }).spatialNavigationPrevented = true;
            const time = target(event.key === 'Home' ? 0 : 1);
            if (time !== null) {
                onWake();
                onSeek(time);
            }
        }
    };

    const goLive = () => {
        const end = target(1);
        if (end === null) return;
        onSeek(end);
        onPlay();
    };

    return (
        <div className={classNames(styles['row'], styles[surfaceMode], { [styles['compact']]: compact, [styles['busy']]: panelOpen })}>
            <div ref={bar} {...slider} onKeyDown={onKeyDown} className={classNames(styles['bar'], { [styles['on-air']]: live })}>
                {segments.map(({ start, span, regions }, i) => (
                    <div className={styles['segment']} key={start} style={{
                        '--start': start, '--span': span, left: `${start * 100}%`,
                        width: `calc(${span * 100}% - ${i < segments.length - 1 ? 3 : 0}px)`,
                    } as React.CSSProperties}>
                        {regions.map(({ left, right }, i) => (
                            <i key={i} className={styles['notice']} style={{ left: `${left * 100}%`, right: `${right * 100}%` }} />
                        ))}
                        <i className={styles['buffered']} />
                        <i className={styles['preview']} />
                        <i className={styles['progress']} />
                    </div>
                ))}
                <span className={styles['handle']} />
                {seekable && <HoverTime bar={bar} clock={clock} duration={duration} chapters={chapters} live={live} />}
            </div>
            {!compact && <TimeLabel {...{ clock, duration, preview, playbackSpeed, live, paused, seekable }} onGoLive={goLive} />}
        </div>
    );
};

export default SeekBar;
