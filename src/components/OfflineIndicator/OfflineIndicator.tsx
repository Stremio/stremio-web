// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useOfflineToast from 'stremio/common/useOfflineToast';
import useOnline from 'stremio/common/useOnline';

type Props = {
    className?: string,
    iconClassName?: string,
};

const OfflineIndicator = ({ className, iconClassName }: Props) => {
    const { t } = useTranslation();
    const online = useOnline();
    const showToast = useOfflineToast();

    return online ? null : (
        <Button className={className} aria-label={t('NOTIFICATION_OFFLINE')} onMouseEnter={showToast} onClick={showToast}>
            <Icon className={iconClassName} name={'cloud-off'} />
        </Button>
    );
};

export default OfflineIndicator;
