// Copyright (C) 2017-2025 Smart code 203358507

import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextInput } from 'stremio/components';
import useAddonDetails from 'stremio/components/AddonDetailsPanel/useAddonDetails';
import { normalizeAddonUrl } from 'stremio/components/AddonDetailsPanel/addonUrl';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './Add.less';

type Props = {
    onCancel: () => void;
    onAddUrl: (addon: Addon) => void;
};

const AddAddonItem = ({ onCancel, onAddUrl }: Props) => {
    const { t } = useTranslation();
    const [inputValue, setInputValue] = useState('');
    const [transportUrl, setTransportUrl] = useState<string | null>(null);

    const addonDetails = useAddonDetails(transportUrl);

    const handleValueChange = useCallback(({ target }: ChangeEvent<HTMLInputElement>) => {
        setInputValue(target.value);
        setTransportUrl(null);
    }, []);

    const onSubmit = useCallback(() => {
        setTransportUrl(normalizeAddonUrl(inputValue));
    }, [inputValue]);

    useEffect(() => {
        const { remoteAddon } = addonDetails;
        if (transportUrl && remoteAddon?.content.type === 'Ready' &&
            normalizeAddonUrl(remoteAddon.content.content.transportUrl) === normalizeAddonUrl(transportUrl)) {
            onAddUrl(remoteAddon.content.content);
        }
    }, [transportUrl, addonDetails, onAddUrl]);

    return (
        <div className={classNames(styles['add-item'], styles['item'])}>
            <TextInput
                className={styles['input']}
                value={inputValue}
                onChange={handleValueChange}
                onSubmit={onSubmit}
                placeholder={t('PASTE_ADDON_URL')}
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
