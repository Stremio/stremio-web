// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import styles from './CastOverlay.less';

type Props = {
    deviceName: string,
    onDisconnect: () => void,
};

const CastOverlay = ({ deviceName, onDisconnect }: Props) => {
    const { t } = useTranslation();

    return (
        <React.Fragment>
            <Icon name={'cast-connected'} />
            <span className={styles['label']}>{t('CASTING_TO')}</span>
            <h3>{deviceName}</h3>
            <Button role={'button'} onClick={onDisconnect}>{t('MOBILE_DISCONNECT')}</Button>
        </React.Fragment>
    );
};

export default CastOverlay;
