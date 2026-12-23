// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Button from 'stremio/components/Button';
import { findChapterIndex } from '../chapters';
import { useClock } from '../clock';
import formatTime from '../ControlBar/SeekBar/formatTime';
import type { Chapter, PlaybackClock } from '../types';
import styles from './SideDrawer.less';

type Props = {
    chapters: Chapter[],
    clock: PlaybackClock,
    paused: boolean | null,
    onSeek: (time: number) => void,
};

const Chapters = memo(({ chapters, clock, paused, onSeek }: Props) => {
    const { t } = useTranslation();
    const list = useRef<HTMLDivElement>(null);
    const activeChapterIndex = useClock(clock, ({ time }) => findChapterIndex(chapters, time));

    useLayoutEffect(() => {
        list.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'center' });
    }, []);

    return (
        <div ref={list} className={styles['chapters']}>
            {chapters.map(({ time, title }, index) => {
                const active = activeChapterIndex === index;
                const number = String(index + 1);
                const label = title ?? t('PLAYER_CHAPTER').replace('%s', number);
                return (
                    <Button key={time} className={styles['chapter']} role={'button'} aria-current={active} onClick={() => onSeek(time)}>
                        {active ?
                            <span className={styles['equalizer']} data-paused={paused} aria-hidden={'true'}><i /><i /><i /><i /></span>
                            :
                            <span className={styles['number']}>{index < 9 ? `0${number}` : number}</span>
                        }
                        <span className={styles['title']}>{label}</span>
                        <span className={styles['time']}>{formatTime(time)}</span>
                    </Button>
                );
            })}
        </div>
    );
});

Chapters.displayName = 'Chapters';

export default Chapters;
