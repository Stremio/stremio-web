// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { Tooltip } from 'stremio/common/Tooltips';
import Button from 'stremio/components/Button';
import { TOGGLE_LABELS } from 'stremio/common/useDownloads';
import styles from './DownloadState.less';

const CIRCUMFERENCE = 2 * Math.PI * 16.5;

const ICONS: Record<Exclude<DownloadStatus, 'Finished'>, string> = {
    Running: 'pause',
    Paused: 'download',
    Error: 'reset',
};

type Props = {
    className?: string,
    status: Exclude<DownloadStatus, 'Finished'>,
    progress: number,
    tooltip?: boolean,
    onClick?: () => void,
};

const DownloadState = ({ className, status, progress, tooltip = false, onClick }: Props) => {
    const { t } = useTranslation();

    const onButtonClick = useCallback((event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        onClick?.();
    }, [onClick]);

    const onKeyDown = useCallback((event: React.KeyboardEvent) => {
        if (event.key === 'Enter') {
            event.stopPropagation();
        }
    }, []);

    const content = (
        <React.Fragment>
            <svg className={styles['ring']} viewBox={'0 0 36 36'} aria-hidden={'true'}>
                <circle className={styles['track']} cx={18} cy={18} r={16.5} />
                <circle className={styles['value']} cx={18} cy={18} r={16.5} strokeDasharray={`${CIRCUMFERENCE * progress / 100} ${CIRCUMFERENCE}`} />
            </svg>
            <Icon className={styles['icon']} name={ICONS[status]} />
        </React.Fragment>
    );

    const classes = classNames(className, styles['download-state'], styles[status.toLowerCase()]);

    if (typeof onClick === 'function') {
        const label = t(TOGGLE_LABELS[status]);
        return (
            <Button className={classNames(classes, styles['toggle'])} title={tooltip ? undefined : label} aria-label={label} onClick={onButtonClick} onKeyDown={onKeyDown}>
                {tooltip ? <Tooltip label={label} position={'top'} /> : null}
                {content}
            </Button>
        );
    }

    return (
        <span className={classes} aria-hidden={'true'}>
            {content}
        </span>
    );
};

export default DownloadState;
