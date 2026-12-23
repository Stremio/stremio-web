// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import useSlider from './useSlider';
import styles from './RangeSlider.less';

type Props = {
    label: string,
    value: number,
    min: number,
    max: number,
    step?: number,
    steps?: readonly number[],
    notch?: number,
    disabled?: boolean,
    format?: (value: number) => string,
    onChange: (value: number) => void,
};

const RangeSlider = ({ label, value, min, max, step = 1, steps, notch, disabled, format = String, onChange }: Props) => {
    const end = steps ? steps.length - 1 : max;
    const start = steps ? 0 : min;
    const current = steps ? steps.reduce((nearest, n, i) => Math.abs(n - value) < Math.abs(steps[nearest] - value) ? i : nearest, 0) : value;
    const fraction = Math.max(0, Math.min(1, (current - start) / (end - start)));
    const slider = useSlider({
        label, disabled, min: start, max: end, value: current, valueText: format(value), step,
        inset: notch === undefined,
        onChange: (n) => onChange(steps ? steps[n] : Number(n.toFixed(2))),
    });

    return (
        <div className={classNames(styles['range'], { [styles['stepped']]: steps, [styles['thin']]: notch !== undefined })}>
            <div {...slider} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} className={styles['rail']}>
                <div className={styles['fill']} style={{ transform: `scaleX(${fraction})` }} />
                {notch !== undefined && <i className={styles['notch']} style={{ left: `${(notch - min) / (max - min) * 100}%` }} />}
                <div className={styles['track']}>
                    {steps?.map((n, i) => (
                        <span key={n} className={styles['step']} style={{ left: `${i / end * 100}%` }} data-current={i === current}>
                            <span>{format(n)}</span>
                        </span>
                    ))}
                    <div className={styles['handle']} style={{ transform: `translateX(${fraction * 100}%)` }} />
                </div>
            </div>
        </div>
    );
};

export default RangeSlider;
