// Copyright (C) 2017-2024 Smart code 203358507

import React, { memo } from 'react';
import classNames from 'classnames';
import { HorizontalScroll } from 'stremio/components';
import Chip from './Chip';
import styles from './Chips.less';

type Option = {
    label: string,
    value: string,
};

type Props = {
    options: Option[],
    selected: string[],
    onSelect: (value: string) => void,
    type: 'category' | 'chip',
    scrollable?: boolean,
};

const Chips = memo(({ options, selected, onSelect, type, scrollable }: Props) => {
    return (
        <HorizontalScroll
            className={classNames(styles['chips'],
                { [styles['chip']]: type === 'chip' },
                { [styles['category']]: type === 'category' })}
        >
            {
                options.map(({ label, value }) => (
                    <Chip
                        key={value}
                        label={label}
                        value={value}
                        type={type}
                        active={selected.includes(value)}
                        onSelect={onSelect}
                        scrollable={scrollable}
                    />
                ))
            }
        </HorizontalScroll>
    );
});

export default Chips;
