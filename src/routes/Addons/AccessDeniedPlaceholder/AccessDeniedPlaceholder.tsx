// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Image } from 'stremio/components';
import styles from './AccessDeniedPlaceholder.less';

const ACCESS_DENIED_ILLUSTRATION = require('/assets/images/empty.png');

const AccessDeniedPlaceholder = () => {
    const { t } = useTranslation();

    return (
        <div className={styles['placeholder']}>
            <div className={styles['image-container']}>
                <Image
                    className={styles['image']}
                    src={ACCESS_DENIED_ILLUSTRATION}
                    alt={''}
                />
            </div>
            <p className={styles['message']}>
                {t('USER_PROFILES_ADDONS_ACCESS_DENIED')}
            </p>
        </div>
    );
};

export default AccessDeniedPlaceholder;
