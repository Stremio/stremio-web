import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import classnames from 'classnames';
import BottomSheet from '../BottomSheet';
import styles from './SubtitlesLiveSync.less';
import Button from '../Button';

type Subtitle = {
    startTime: number;
    endTime: number;
    text: string;
    isCurrent: boolean;
};

type Props = {
    show: boolean;
    subtitles: Subtitle[]
    onDelayUpdated: (value: number) => void;
};

const LiveSyncSubtitlesModal: FC<Props> = ({ show, subtitles, onDelayUpdated }) => {
    const [isUserScrolling, setIsUserScrolling] = useState(false);
    const scrollTimeout = useRef<NodeJS.Timeout | null>(null);
    const subtitlesContainerRef = useRef<HTMLDivElement>(null);
    const currentLineRef = useRef<HTMLDivElement | null>(null);

    const setCurrentLineRef = useCallback((el: HTMLDivElement | null) => {
        if (el) currentLineRef.current = el;
    }, []);

    const renderSubtitleLine = (line: Subtitle) => {
        return <Button ref={line.isCurrent ? setCurrentLineRef : null} key={line.startTime} className={classnames(styles['subtitle-container'], { [styles['active']]: line.isCurrent })}
            onClick={() => handleLineSelect((line))}
            onMouseDown={(event) => {
                event.nativeEvent.subtitlesMenuClosePrevented = true;
            }}
            dangerouslySetInnerHTML={{ __html: line.text }}
        />;
    };
    const handleUserScroll = () => {
        setIsUserScrolling(true);
        if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
        scrollTimeout.current = setTimeout(() => setIsUserScrolling(false), 1000);
    };
    const handleLineSelect = (line: Subtitle) => {
        const currentLineTimeOffset = subtitles.find((line) => line.isCurrent)?.endTime;
        let delay = 0;
        if (currentLineTimeOffset >= line.endTime) {
            delay = line.endTime - currentLineTimeOffset;
        } else {
            delay = line.endTime - currentLineTimeOffset;
        }
        delay = Math.floor(delay / 250) * 250;
        onDelayUpdated(delay);
    };
    useEffect(() => {
        return () => {
            clearTimeout(scrollTimeout.current as NodeJS.Timeout);
        };
    }, []);

    useEffect(() => {
        if (!currentLineRef.current || isUserScrolling) return;

        const container = subtitlesContainerRef.current;
        const lineEl = currentLineRef.current;

        if (container && lineEl) {
            const containerHeight = container.clientHeight;
            const lineOffsetTop = lineEl.offsetTop;
            const lineHeight = lineEl.clientHeight;

            container.scrollTo({
                top: lineOffsetTop - containerHeight / 2 + lineHeight / 2,
                behavior: 'smooth',
            });
        }
    }, [subtitles, currentLineRef.current, subtitlesContainerRef.current, isUserScrolling]);

    return (
        <div onMouseDown={(event) => { event.nativeEvent.subtitlesMenuClosePrevented = true; }}>
            <BottomSheet title={'Subtitles Live Sync'} show={show} onClose={() => null} showOnDesktop>
                <div className={styles['content-container']}>
                    <div className={styles['sub-title']}>Choose the line you just heard to sync the subtitles delay</div>
                    <div ref={subtitlesContainerRef} className={styles['subtitles-container']} onScroll={handleUserScroll}>
                        {subtitles?.map((line) => renderSubtitleLine(line))}
                    </div>
                </div>
            </BottomSheet>
        </div>
    );
};

export default LiveSyncSubtitlesModal;
