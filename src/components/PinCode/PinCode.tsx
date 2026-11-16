// Copyright (C) 2017-2025 Smart code 203358507

import React, { ChangeEvent, KeyboardEvent, useEffect, useRef } from 'react';
import styles from './PinCode.less';
import TextInput from '../TextInput';
import classNames from 'classnames';

const CODE_LENGTH = 4;

interface Props {
    className?: string,
    value: string[];
    onChange: (code: string[]) => void;
    size?: 'regular' | 'small',
    autoFocus?: boolean,
    error?: string,
}

const PinCode = (props: Props) => {
    const values = Array.from({ length: CODE_LENGTH }, (_, index) => props.value[index] ?? '');
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    const hasError = Boolean(props.error);

    const handleInput = (index: number, e: ChangeEvent<HTMLInputElement>) => {
        const target = e.target;
        const lastChar = target.value.slice(-1);

        if (lastChar && !/^\d$/.test(lastChar)) {
            target.value = values[index];
            return;
        }

        const newValues = [...values];
        newValues[index] = lastChar;
        props.onChange(newValues);

        if (lastChar && index < CODE_LENGTH - 1) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== 'Backspace') return;

        e.preventDefault();
        if (values[index]) {
            const newValues = [...values];
            newValues[index] = '';
            props.onChange(newValues);
        } else if (index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    useEffect(() => {
        if (hasError) {
            inputs.current[0]?.focus();
        }
    }, [hasError]);

    return (
        <div className={classNames(props.className, styles['wrapper'])}>
            <div className={styles['pin-code']}>
                {Array.from({ length: CODE_LENGTH }).map((_, i) => (
                    <TextInput
                        key={i}
                        ref={(el) => (inputs.current[i] = el)}
                        className={classNames(styles['field'], { [styles['small']]: props.size === 'small'} )}
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={values[i]}
                        maxLength={1}
                        autoFocus={props.autoFocus && i === 0}
                        onChange={(e) => handleInput(i, e)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                    />
                ))}
            </div>
            {hasError && <div className={styles['error']}>{props.error}</div>}
        </div>
    );
};

export default PinCode;
