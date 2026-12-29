// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import styles from './SyncButton.less';

type Props = {
    label: string,
    icon?: string,
    accent?: boolean,
    success?: boolean,
    disabled?: boolean,
    preparing?: boolean,
    busy?: boolean,
    onClick: () => void,
};

const SyncButton = ({ label, icon, accent, success, disabled, preparing, busy, onClick }: Props) => {
    const className = classNames(styles['sync'], {
        [styles['accent']]: accent,
        [styles['success']]: success,
        [styles['disabled']]: disabled,
        [styles['preparing']]: preparing,
    });
    const content = (
        <React.Fragment>
            {busy ? <i /> : icon && <Icon name={icon} />}
            <span>{label}</span>
        </React.Fragment>
    );
    return disabled || success || busy || preparing ?
        <div className={className} role={'status'} aria-busy={!!(busy || preparing)}>{content}</div>
        :
        <Button className={className} role={'button'} onClick={onClick}>{content}</Button>;
};

export default SyncButton;
