// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useRef } from 'react';
import classnames from 'classnames';
import { Button } from 'stremio/components';
import type { Subtitle } from './types';
import { stripHTML } from './types';
import styles from './LiveSync.less';

type Props = Subtitle & {
    index: number;
    onSelect: (startTime: number) => void;
    onLineRef: (index: number, el: HTMLDivElement | null, isCurrent: boolean, isMatch: boolean) => void;
};

const SubtitleLine = ({ index, startTime, text, isCurrent, selected, match, currentMatch, onSelect, onLineRef }: Props) => {
    const elRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        onLineRef(index, elRef.current, isCurrent, match);
    }, [index, isCurrent, match, onLineRef]);

    const onClick = useCallback(() => {
        onSelect(startTime);
    }, [startTime, onSelect]);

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
        >
            {stripHTML(text)}
        </Button>
    );
};

export default React.memo(SubtitleLine);
