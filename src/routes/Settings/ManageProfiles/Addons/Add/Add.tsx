// Copyright (C) 2017-2026 Smart code 203358507

import React, { ChangeEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextInput } from 'stremio/components';
import ModalDialog from 'stremio/components/ModalDialog';
import useAddonDetails from 'stremio/components/AddonDetailsPanel/useAddonDetails';
import { normalizeAddonUrl } from 'stremio/components/AddonDetailsPanel/addonUrl';
import receivesWatchActivity from 'stremio/components/AddonDetailsPanel/receivesWatchActivity';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './Add.less';

type Props = {
    onCancel: () => void;
    onAddUrl: (addon: Addon) => void;
};

const WatchActivityConsent = ({ addon, onCancel, onAddUrl }: Props & { addon: Addon }) => {
    const { t } = useTranslation();
    const [trusted, setTrusted] = useState(false);
    const title = addon.manifest.name || addon.manifest.id;

    return (
        <ModalDialog
            title={title}
            role={'dialog'}
            aria-label={title}
            aria-modal={'true'}
            autoFocus
            onCloseRequest={onCancel}
            checkboxes={[{
                label: t('ADDON_WATCH_ACTIVITY_TRUST'),
                checked: trusted,
                onChange: ({ checked }: { checked: boolean }) => setTrusted(checked),
            }]}
            buttons={[
                {
                    label: t('BUTTON_CANCEL'),
                    className: styles['cancel-button'],
                    props: { role: 'button', activateOnSpace: true, onClick: onCancel },
                },
                {
                    label: t('ADDON_INSTALL'),
                    props: {
                        role: 'button',
                        activateOnSpace: true,
                        disabled: !trusted,
                        'aria-disabled': !trusted,
                        tabIndex: trusted ? 0 : undefined,
                        onClick: trusted ? () => onAddUrl(addon) : undefined,
                    },
                },
            ]}
        >
            <p className={styles['warning']}>{t('ADDON_WATCH_ACTIVITY_WARNING')}</p>
        </ModalDialog>
    );
};

const AddAddonItem = ({ onCancel, onAddUrl }: Props) => {
    const { t } = useTranslation();
    const [inputValue, setInputValue] = useState('');
    const [transportUrl, setTransportUrl] = useState<string | null>(null);

    const { selected, remoteAddon } = useAddonDetails(transportUrl);
    const addon = transportUrl && normalizeAddonUrl(selected?.transportUrl) === transportUrl &&
        remoteAddon?.content.type === 'Ready' && normalizeAddonUrl(remoteAddon.content.content.transportUrl) === transportUrl ?
        remoteAddon.content.content : null;
    const requiresTrust = receivesWatchActivity(addon?.manifest);

    const handleValueChange = useCallback(({ target }: ChangeEvent<HTMLInputElement>) => {
        setInputValue(target.value);
        setTransportUrl(null);
    }, []);

    const onSubmit = useCallback(() => {
        setTransportUrl(normalizeAddonUrl(inputValue));
    }, [inputValue]);

    useEffect(() => {
        if (addon && !requiresTrust) onAddUrl(addon);
    }, [addon, requiresTrust, onAddUrl]);

    if (addon && requiresTrust) {
        return <WatchActivityConsent addon={addon} onCancel={onCancel} onAddUrl={onAddUrl} />;
    }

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
