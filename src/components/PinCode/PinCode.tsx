// Copyright (C) 2017-2025 Smart code 203358507

import React, { FormEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import debounce from 'lodash.debounce';
import styles from './PinCode.less';
import TextInput from '../TextInput';
import classNames from 'classnames';

const CODE_LENGTH = 4;
const SUBMIT_THRESHOLD = 500;

interface Props {
    value?: string;
    onSubmit?: (code: string) => void;
    onChange?: (code: string) => void;
    size?: 'regular' | 'small',
    autoFocus?: boolean,
    error?: string,
}

const PinCode = (props: Props) => {
    const [values, setValues] = useState(props.value?.length === 4 ? props.value.split('') : Array(CODE_LENGTH).fill(''));
    const [focusedId, setFocusedId] = useState(props.autoFocus ? 0 : -1);
    const [submitting, setSubmitting] = useState(false);
    const inputs: HTMLInputElement[] = [];

    const submitDebounced = React.useCallback(debounce(() => {
        onSubmit();
    }, SUBMIT_THRESHOLD), []);

    const hasError = useMemo(() => props.error && props.error.length > 0, [props.error]);

    const handleInput = (index: number, e: FormEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        const value = target.value;
        const lastChar = value.slice(-1);

        if (!/^\d$/.test(lastChar)) {
            target.value = values[index] ?? '';
            return;
        }

        const newValues = [...values];
        newValues[index] = lastChar;
        setValues(newValues);

        if (target.value && index < CODE_LENGTH - 1) {
            setFocusedId(index + 1);
        } else if (target.value && index === CODE_LENGTH - 1) {
            setFocusedId(-1);
            submitDebounced();
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Backspace' && !values[index] && index > 0) {
            setFocusedId(index - 1);
        } else if (e.key === 'Backspace' && values[index]) {
            const newValues = [...values];
            newValues[index] = '';
            setValues(newValues);
        }
    };

    const onSubmit = () => {
        if (submitting) return;

        setSubmitting(true);
        const pinCode = values.join('');
        props.onSubmit?.(pinCode);
        setSubmitting(false);
    };

    useEffect(() => {
        const pin = values.join('');
        if (pin !== props.value) {
            if (props.value === '' || !props.value) {
                setValues(Array(CODE_LENGTH).fill(''));
            } else {
                setValues(props.value.split(''));
            }
        }
    }, [props.value]);

    useEffect(() => {
        const pinCode = values.join('');
        props.onChange?.(pinCode);
    }, [values]);

    useEffect(() => {
        if (focusedId !== -1) {
            inputs[focusedId].focus();
        }
    }, [focusedId]);

    useEffect(() => {
        if (hasError) {
            setValues(Array(CODE_LENGTH).fill(''));
            setFocusedId(0);
        }
    }, [hasError]);

    useEffect(() => {
        return () => {
            submitDebounced.cancel();
        };
    }, []);

    return (
        <div className={styles['wrapper']}>
            <div className={styles['pin-code']}>
                {Array.from({ length: CODE_LENGTH }).map((_, i) => (
                    <TextInput
                        key={i}
                        ref={(el) => (inputs[i] = el as HTMLInputElement)}
                        className={classNames(styles['field'], { [styles['small']]: props.size === 'small'} )}
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={values[i]}
                        maxLength={1}
                        onInput={(e) => handleInput(i, e)}
                        onKeyDown={(e) => handleKeyDown(i, e)}
                    />
                ))}
            </div>
            {hasError && <div className={styles['error']}>{props.error}</div>}
        </div>
    );
};

export default PinCode;
