import React, { MouseEvent, RefCallback, useCallback } from 'react';
import classnames from 'classnames';
import { Button } from 'stremio/components';
import type { Subtitle } from './types';
import styles from './LiveSync.less';

const STRIP_HTML_RE = /<[^>]*>/g;

const stripHTML = (html: string): string => {
    return html.replace(STRIP_HTML_RE, '');
};

type Props = Subtitle & {
    onSelect: (startTime: number, endTime: number) => void;
    onMouseDown: (event: MouseEvent) => void;
    lineRef?: RefCallback<HTMLDivElement>;
};

const SubtitleLine = ({ startTime, endTime, text, isCurrent, selected, match, currentMatch, onSelect, onMouseDown, lineRef }: Props) => {
    const onClick = useCallback(() => {
        onSelect(startTime, endTime);
    }, [startTime, endTime, onSelect]);

    return (
        <Button
            ref={lineRef}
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
