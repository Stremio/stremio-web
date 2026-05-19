// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import styles from './styles.less';

type Props = {
    className?: string;
    size?: 'default' | 'icon-only';
    title?: string;
};

const SupporterBadge = ({ className, size = 'default', title }: Props) => {
    const { t } = useTranslation();
    return (
        <div
            className={classnames(styles['supporter-badge'], styles[`size-${size}`], className)}
        >
            <Icon className={styles['icon']} name={'heart'} />
            {size === 'default' ? <span className={styles['label']}>{t('USER_PROFILES_LABEL')}</span> : null}
        </div>
    );
};

export default SupporterBadge;
