// Copyright (C) 2017-2026 Smart code 203358507

import React, { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from 'stremio/components/Button';
import formatTime from '../ControlBar/SeekBar/formatTime';
import Option from './Option';
import styles from './ChaptersMenu.less';

type Props = {
    chapters: { title: string, time: number }[],
    playbackTime: number | null,
    onSelect: (time: number) => void,
};

const onChapterKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === ' ') event.stopPropagation();
};

const ChaptersMenu = ({ chapters, playbackTime, onSelect }: Props) => {
    const { t } = useTranslation();
    const [expanded, setExpanded] = useState(false);
    const activeChapterRef = useRef<HTMLDivElement>(null);
    const currentChapter = playbackTime === null ? -1 : chapters.findIndex(({ time }, index) =>
        time <= playbackTime && (index === chapters.length - 1 || chapters[index + 1].time > playbackTime));

    useLayoutEffect(() => {
        if (expanded) activeChapterRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [expanded]);

    return (
        <>
            <Option icon={'episodes'} label={t('PLAYER_CHAPTERS')} expanded={expanded} onClick={() => setExpanded((value) => !value)} onKeyDown={onChapterKeyDown} />
            {expanded && (
                <div className={styles['chapter-list']}>
                    {chapters.map(({ title, time }, index) => (
                        <Button
                            key={time + '-' + index}
                            ref={index === currentChapter ? activeChapterRef : undefined}
                            className={styles['chapter']}
                            role={'button'}
                            activateOnSpace
                            aria-current={index === currentChapter ? 'true' : undefined}
                            onClick={() => onSelect(time)}
                            onKeyDown={onChapterKeyDown}
                        >
                            <span className={styles['time']}>{formatTime(time)}</span>
                            {title && <span className={styles['title']} dir={'auto'} title={title}>{title}</span>}
                        </Button>
                    ))}
                </div>
            )}
        </>
    );
};

export default ChaptersMenu;
