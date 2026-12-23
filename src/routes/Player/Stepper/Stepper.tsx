// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useLiveRef from 'stremio/common/useLiveRef';
import { getDelayStepMultiplier, DELAY_REPEAT_DELAY_MS, DELAY_REPEAT_INTERVAL_MS } from '../delay';
import styles from './Stepper.less';

type Props = {
    className?: string,
    label: string,
    value: number,
    unit?: string,
    step: number,
    min?: number,
    max?: number,
    disabled?: boolean,
    accelerate?: boolean,
    onReset?: () => void,
    onChange: (value: number) => void,
};

const Stepper = ({ className, label, value, unit = 's', step, min = -Infinity, max = Infinity, disabled, accelerate, onReset, onChange }: Props) => {
    const { t } = useTranslation();
    const latest = useLiveRef(onChange);
    const timer = useRef<number>();
    const repeated = useRef(false);
    const cancel = useCallback(() => window.clearTimeout(timer.current), []);

    useLayoutEffect(() => {
        if (disabled) cancel();
        window.addEventListener('blur', cancel);
        return () => {
            window.removeEventListener('blur', cancel);
            cancel();
        };
    }, [cancel, disabled]);

    const adjust = (current: number, delta: number) => {
        const next = Math.max(min, Math.min(max, Math.round((current + delta) * 1000) / 1000));
        if (current !== next) latest.current(next);
        return next;
    };

    const start = (event: React.PointerEvent) => {
        const button = (event.target as Element).closest<HTMLElement>('[data-direction]');
        if (!button || disabled || event.button !== 0 || !event.isPrimary) return;
        const direction = Number(button.dataset.direction);
        cancel();
        repeated.current = false;
        button.setPointerCapture(event.pointerId);
        const startTime = performance.now();
        let current = value;
        const repeat = () => {
            repeated.current = true;
            const multiplier = accelerate ? getDelayStepMultiplier(performance.now() - startTime) : 1;
            current = adjust(current, direction * step * multiplier);
            if (current > min && current < max) timer.current = window.setTimeout(repeat, DELAY_REPEAT_INTERVAL_MS);
        };
        timer.current = window.setTimeout(repeat, DELAY_REPEAT_DELAY_MS);
    };

    const button = (direction: number) => {
        const off = disabled || (direction > 0 ? value >= max : value <= min);
        const delta = direction * step;
        return (
            <Button className={styles['button']} role={'button'} data-direction={direction}
                aria-label={`${label} ${direction > 0 ? '+' : '−'}${step}${unit}`}
                disabled={off} aria-disabled={off} tabIndex={off ? undefined : 0} data-gamepad-skip={off || undefined}
                onClick={(event) => {
                    if (!off && (event.detail === 0 || !repeated.current)) adjust(value, delta);
                }}>
                <Icon name={direction > 0 ? 'add' : 'remove'} />
            </Button>
        );
    };

    const formatted = disabled ? '--' : `${value > 0 ? '+' : ''}${value.toFixed(2)}${unit}`;
    return (
        <div className={classNames(styles['controls'], className)} role={'group'} aria-label={label}>
            {onReset && !disabled && value !== 0 &&
                <Button className={styles['reset']} role={'button'} onClick={onReset}
                    aria-label={`${t('PLAYER_RESET', { defaultValue: 'Reset' })} ${label}`}>
                    <Icon name={'reset'} />
                </Button>
            }
            <div className={styles['stepper']} onPointerDown={start} onPointerUp={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}>
                {button(-1)}
                <output>{formatted}</output>
                {button(1)}
            </div>
        </div>
    );
};

export default Stepper;
