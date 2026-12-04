// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import styles from './SyncButton.less';

type Props = {
    className?: string,
    iconClassName?: string,
    icon?: string,
    label: string,
    title: string,
    preparing?: boolean,
    disabled?: boolean,
    busy?: boolean,
    onClick?: () => void,
    children?: React.ReactNode,
};

const SyncButton = ({ className, iconClassName, icon, label, title, preparing, disabled, busy, onClick, children }: Props) => {
    const { t } = useTranslation();

    return (
        <Button
            className={classNames(className, styles['sync-button'], { [styles['preparing']]: preparing })}
            title={preparing ? t('LOADING') : title}
            disabled={preparing || disabled}
            aria-busy={preparing || busy}
            onClick={onClick}
        >
            {children}
            {icon ? <Icon className={classNames(styles['icon'], iconClassName)} name={icon} /> : null}
            <div className={styles['label']}>{label}</div>
        </Button>
    );
};

export default React.memo(SyncButton);
