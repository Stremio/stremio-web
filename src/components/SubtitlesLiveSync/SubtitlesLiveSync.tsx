import React, { FC, useCallback, useLayoutEffect, useRef, useState } from 'react';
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
    subtitles: Subtitle[];
    videoTime: number;
    onDelayUpdated: (value: number) => void;
};

const LiveSyncSubtitlesModal: FC<Props> = ({ show, subtitles, videoTime, onDelayUpdated }) => {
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
        scrollTimeout.current = setTimeout(() => setIsUserScrolling(false), 10000);
    };
    const handleLineSelect = (line: Subtitle) => {
        let delay = 0;
        if (videoTime >= line.endTime) {
            delay = videoTime - line.endTime;
        } else {
            delay = -(line.endTime - videoTime);
        }
        onDelayUpdated(delay);
    };
    useLayoutEffect(() => {
        return () => {
            clearTimeout(scrollTimeout.current as NodeJS.Timeout);
        };
    }, []);

    useLayoutEffect(() => {
        const container = subtitlesContainerRef.current;
        if (!container) return;

        container.addEventListener('scroll', handleUserScroll, { passive: true });

        return () => container.removeEventListener('scroll', handleUserScroll);
    }, []);

    useLayoutEffect(() => {
        const container = subtitlesContainerRef.current;
        const lineEl = currentLineRef.current;

        if (!lineEl || isUserScrolling) return;

        if (container && lineEl) {
            const containerHeight = container.clientHeight;
            const lineOffsetTop = lineEl.offsetTop;
            const lineHeight = lineEl.clientHeight;

            container.scrollTo({
                top: lineOffsetTop - containerHeight / 2 + lineHeight / 2,
                behavior: 'smooth',
            });
        }
    }, [currentLineRef.current, subtitlesContainerRef, isUserScrolling]);

    return (
        <div onMouseDown={(event) => { event.nativeEvent.subtitlesMenuClosePrevented = true; }}>
            <BottomSheet
                title={'Subtitles Live Sync'}
                show={show} onClose={() => null}
                showOnDesktop
                preventCloseOnTouch
                closeButton
                contentContainerStyles={styles['content-container-wrapper']}
            >
                <div className={styles['content-container']}>
                    <div className={styles['sub-title']}>Choose the line you just heard to sync the subtitles delay:</div>
                    <div ref={subtitlesContainerRef} className={styles['subtitles-container']}>
                        {subtitles?.map((line) => renderSubtitleLine(line))}
                    </div>
                </div>
            </BottomSheet>
        </div>
    );
};

export default LiveSyncSubtitlesModal;
