// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import type useCast from '../useCast';
import styles from './Cast.less';

type Props = {
    cast: ReturnType<typeof useCast>,
    onClose: () => void,
};

const Cast = ({ cast, onClose }: Props) => {
    const { t } = useTranslation();
    const { castDevices: devices, castDevicesLoading: loading, activeDeviceId, retryDeviceId, castToDevice, disconnect } = cast;

    const select = (id: string) => {
        if (id === activeDeviceId || id === retryDeviceId) disconnect();
        else castToDevice(id);
        onClose();
    };

    return (
        <React.Fragment>
            <h2 className={styles['header']}>
                {t('CAST')}
                {loading && <i className={styles['spinner']} role={'status'} aria-label={t('STREAM_LOADING')} />}
            </h2>
            {!loading && devices.length === 0 && <p className={styles['empty']}>{t('PLAYER_NO_CAST_DEVICES_FOUND')}</p>}
            {devices.length > 0 &&
                <div className={styles['devices']}>
                    {devices.map(({ id, type, name }) => {
                        const active = id === activeDeviceId;
                        const icon = type === 'tv' ? 'series-outline' : 'cast';
                        const protocol = type === 'tv' ? 'DLNA' : 'Chromecast';
                        return (
                            <Button key={id} role={'button'} className={styles['device']} aria-pressed={active} onClick={() => select(id)}>
                                <Icon name={active ? 'cast-connected' : icon} />
                                <span>{name}</span>
                                <small>{id === retryDeviceId ? t('MOBILE_DISCONNECT') : protocol}</small>
                            </Button>
                        );
                    })}
                </div>
            }
        </React.Fragment>
    );
};

export default Cast;
