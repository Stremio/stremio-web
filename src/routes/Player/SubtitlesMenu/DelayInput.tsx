// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'stremio/components';
import styles from './DelayInput.less';

type Props = {
    delay: number,
    onChange: (delay: number) => void,
};

const DelayInput = ({ delay, onChange }: Props) => {
    const { t } = useTranslation();
    const seconds = String(delay / 1000);

    const onBlur = ({ currentTarget }: React.FocusEvent<HTMLInputElement>) => {
        const value = currentTarget.value.trim().replace(',', '.');
        currentTarget.value = currentTarget.defaultValue;
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value)) return;

        const nextDelay = Math.round(Number(value) * 1000);
        if (Number.isSafeInteger(nextDelay) && nextDelay !== delay) {
            onChange(nextDelay);
        }
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter' || event.key === 'Escape') {
            event.preventDefault();
            if (event.key === 'Escape') event.currentTarget.value = seconds;
            event.currentTarget.blur();
        }
    };

    return (
        <TextInput
            key={delay}
            className={styles['delay-input']}
            aria-label={t('DELAY')}
            dir={'ltr'}
            defaultValue={`${seconds}s`}
            onFocus={({ currentTarget }) => {
                currentTarget.value = seconds;
                currentTarget.select();
            }}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
        />
    );
};

export default DelayInput;
