// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useFullscreen from 'stremio/common/Fullscreen';
import usePWA from 'stremio/common/usePWA';
import PlayerClock from './PlayerClock';
import styles from './PlayerNavBar.less';

type Props = {
    className?: string,
    title?: string,
    subtitle?: string,
    hdrInfo?: { gamma?: string } | null,
    showClock?: boolean,
    actions?: React.ReactNode,
    onBack?: () => void,
    onPointerDown?: React.PointerEventHandler,
    tooltip?: (text: string, align?: 'start' | 'end') => React.ReactNode,
};

const PlayerNavBar = memo(({ className, title, subtitle, hdrInfo, showClock, actions, onBack, onPointerDown, tooltip }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [fullscreen, requestFullscreen, exitFullscreen, , supported] = useFullscreen();
    const [isIOSPWA] = usePWA();
    const fullscreenLabel = fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN');
    const hdr = hdrInfo?.gamma === 'pq' ? 'HDR10' : 'HLG';

    return (
        <nav className={classNames(className, styles['player-nav'])} onPointerDown={onPointerDown}>
            <Button className={styles['button']} role={'button'} aria-label={t('BACK')} onClick={onBack ?? (() => navigate(-1))}>
                <Icon name={'chevron-back'} />
                {tooltip?.(t('BACK'), 'start')}
            </Button>
            <div className={styles['titles']}>
                <div className={styles['title']}>
                    <span>{title}</span>
                    {(hdrInfo?.gamma === 'pq' || hdrInfo?.gamma === 'hlg') &&
                        <span className={styles['hdr']} aria-label={hdr}>
                            <Icon name={'hdr'} />
                            {tooltip?.(hdr)}
                        </span>
                    }
                </div>
                {subtitle && <div className={styles['subtitle']}>{subtitle}</div>}
            </div>
            {showClock && <PlayerClock />}
            {actions}
            {!isIOSPWA && supported &&
                <Button className={styles['button']} role={'button'} aria-label={fullscreenLabel}
                    onClick={fullscreen ? exitFullscreen : requestFullscreen}>
                    <Icon name={fullscreen ? 'minimize' : 'maximize'} />
                    {tooltip?.(fullscreenLabel, 'end')}
                </Button>
            }
        </nav>
    );
});

PlayerNavBar.displayName = 'PlayerNavBar';

export default PlayerNavBar;
