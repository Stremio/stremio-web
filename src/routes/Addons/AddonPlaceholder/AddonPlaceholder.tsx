// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import card from '../AddonCard/AddonCard.less';
import styles from './AddonPlaceholder.less';

const AddonPlaceholder = ({ className, compact }: { className: string, compact: boolean }) => {
    const { t } = useTranslation();
    return (
        <div className={className} role={'status'} aria-label={t('LOADING')}>
            {Array.from({ length: compact ? 6 : 10 }, (_, index) => (
                <div key={index} className={classNames(card['card'], styles['placeholder'])}>
                    <i className={styles['tile']} />
                    <i className={styles['name']} />
                    <i className={styles['meta']} />
                    <i className={styles['desc']} />
                    <i className={styles['acts']} />
                </div>
            ))}
        </div>
    );
};

export default AddonPlaceholder;
