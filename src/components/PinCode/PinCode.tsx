// Copyright (C) 2017-2025 Smart code 203358507

import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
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
    const input = useRef<HTMLInputElement>(null);
    const [focused, setFocused] = useState(false);
    const code = props.value.join('');
    const hasError = Boolean(props.error);

    const onChange = (event: ChangeEvent<HTMLInputElement>) => {
        const digits = event.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH);
        props.onChange(Array.from({ length: CODE_LENGTH }, (_, index) => digits[index] ?? ''));
    };

    useEffect(() => {
        if (hasError) {
            input.current?.focus();
        }
    }, [hasError]);

    return (
        <div className={classNames(props.className, styles['wrapper'])}>
            <div className={styles['pin-code']}>
                {Array.from({ length: CODE_LENGTH }).map((_, i) => (
                    <div
                        key={i}
                        className={classNames(styles['field'], {
                            [styles['small']]: props.size === 'small',
                            [styles['active']]: focused && i === Math.min(code.length, CODE_LENGTH - 1),
                        })}
                    >
                        {code[i] ? '•' : null}
                    </div>
                ))}
                <TextInput
                    ref={input}
                    className={styles['input']}
                    type={'text'}
                    inputMode={'numeric'}
                    pattern={'[0-9]*'}
                    value={code}
                    autoFocus={props.autoFocus}
                    onChange={onChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                />
            </div>
            {hasError && <div className={styles['error']}>{props.error}</div>}
        </div>
    );
};

export default PinCode;
