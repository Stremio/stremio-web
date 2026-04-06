import React, { MouseEvent, useCallback, useEffect, useRef } from 'react';
import classnames from 'classnames';
import { Button } from 'stremio/components';
import type { Subtitle } from './types';
import { stripHTML } from './types';
import styles from './LiveSync.less';

type Props = Subtitle & {
    index: number;
    onSelect: (startTime: number, endTime: number) => void;
    onMouseDown: (event: MouseEvent) => void;
    onLineRef: (index: number, el: HTMLDivElement | null, isCurrent: boolean, isMatch: boolean) => void;
};

const SubtitleLine = ({ index, startTime, endTime, text, isCurrent, selected, match, currentMatch, onSelect, onMouseDown, onLineRef }: Props) => {
    const elRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        onLineRef(index, elRef.current, isCurrent, match);
    }, [index, isCurrent, match, onLineRef]);

    const onClick = useCallback(() => {
        onSelect(startTime, endTime);
    }, [startTime, endTime, onSelect]);

    return (
        <Button
            ref={elRef}
            className={classnames(styles['subtitle-container'], {
                [styles['active']]: isCurrent,
                [styles['selected']]: selected && !isCurrent,
                [styles['match']]: match,
                [styles['current-match']]: currentMatch,
            })}
            onClick={onClick}
            onMouseDown={onMouseDown}
        >
            {stripHTML(text)}
        </Button>
    );
};

export default React.memo(SubtitleLine);
