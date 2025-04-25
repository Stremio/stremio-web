// Copyright (C) 2017-2024 Smart code 203358507

import React, { MouseEvent, memo, useCallback, useEffect, useRef } from 'react';
import classNames from 'classnames';
import { Button } from 'stremio/components';
import styles from './Chip.less';

type Props = {
    label: string,
    value: string,
    active: boolean,
    type: 'category' | 'chip',
    onSelect: (value: string) => void,
};

const Chip = memo(({ label, value, active, type, onSelect }: Props) => {
    const ref = useRef<HTMLElement>(null);

    const onClick = useCallback(({ currentTarget }: MouseEvent<HTMLElement>) => {
        const value = currentTarget.dataset['value'];
        value && onSelect(value);
    }, [onSelect]);

    useEffect(() => {
        active && ref.current?.scrollIntoView({
            block: 'nearest',
            inline: 'center',
            behavior: 'smooth',
        });
    }, [active]);

    return (
        <Button
            ref={ref}
            key={value}
            className={classNames(
                styles['button'],
                { [styles['chip']]: type === 'chip' },
                { [styles['category']]: type === 'category' },
                { [styles['active']]: active }
            )}
            tabIndex={-1}
            data-value={value}
            onClick={onClick}
        >
            {label}
        </Button>
    );
});

export default Chip;
