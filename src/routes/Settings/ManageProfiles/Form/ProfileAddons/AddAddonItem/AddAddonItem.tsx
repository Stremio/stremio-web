// Copyright (C) 2017-2025 Smart code 203358507

import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button, TextInput } from 'stremio/components';
const useAddonDetails = require('stremio/components/AddonDetailsModal/useAddonDetails');
import styles from './AddAddonItem.less';

type AddonDetailsState = {
    selected: { transportUrl: string } | null;
    remoteAddon: {
        content: {
            type: 'Loading' | 'Ready' | 'Err';
            content: Addon | { message: string };
        };
    } | null;
    localAddon: Addon | null;
};

type Props = {
    onCancel: () => void;
    onAddUrl: (addon: Addon) => void;
};

const AddAddonItem = ({ onCancel, onAddUrl }: Props) => {
    const { t } = useTranslation();
    const [inputValue, setInputValue] = useState('');
    const [transportUrl, setTransportUrl] = useState<string | null>(null);

    const addonDetails = useAddonDetails(transportUrl) as AddonDetailsState;

    const handleValueChange = useCallback(({ target }: ChangeEvent<HTMLInputElement>) => {
        setInputValue(target.value);
        setTransportUrl(null);
    }, []);

    const onSubmit = useCallback(() => {
        if (inputValue.trim()) {
            setTransportUrl(inputValue.trim());
        }
    }, [inputValue]);

    useEffect(() => {
        if (transportUrl && addonDetails.remoteAddon?.content?.type === 'Ready') {
            const addon = addonDetails.remoteAddon.content.content as Addon;
            onAddUrl(addon);
        }
    }, [transportUrl, addonDetails.remoteAddon, onAddUrl]);

    return (
        <div className={styles['add-item']}>
            <TextInput
                className={styles['input']}
                value={inputValue}
                onChange={handleValueChange}
                onSubmit={onSubmit}
                placeholder={t('ADDON_URL_PLACEHOLDER') || 'Enter addon URL'}
            />
            <div className={styles['actions']}>
                <Button className={styles['add']} onClick={onSubmit}>
                    <Icon name={'checkmark'} className={styles['icon']} />
                </Button>
                <Button className={styles['cancel']} onClick={onCancel}>
                    <Icon name={'close'} className={styles['icon']} />
                </Button>
            </div>
        </div>
    );
};

export default AddAddonItem;
