// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import classNames from 'classnames';
import Button from 'stremio/components/Button';
import styles from './LiveSync.less';

type Props = {
    index: number,
    startTime: number,
    text: string,
    active: boolean,
    selected: boolean,
    match: boolean,
    query: string,
    onSelect: (startTime: number) => void,
    onRef: (index: number, element: HTMLDivElement | null) => void,
};

const SubtitleLine = ({ index, startTime, text, active, selected, match, query, onSelect, onRef }: Props) => {
    const ref = useCallback((element: HTMLDivElement | null) => onRef(index, element), [index, onRef]);
    const position = query ? text.toLowerCase().indexOf(query) : -1;
    return (
        <Button ref={ref} role={'button'} onClick={() => onSelect(startTime)} aria-current={active}
            className={classNames(styles['line'], { [styles['chosen']]: selected, [styles['match']]: match })}>
            {position < 0 ? text :
                <React.Fragment>
                    {text.slice(0, position)}
                    <mark>{text.slice(position, position + query.length)}</mark>
                    {text.slice(position + query.length)}
                </React.Fragment>
            }
        </Button>
    );
};

export default React.memo(SubtitleLine);
