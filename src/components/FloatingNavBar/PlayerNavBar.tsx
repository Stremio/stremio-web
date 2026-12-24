// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import { default as Icon } from '@stremio/stremio-icons/react';
import { useGoBack } from 'stremio-router';
import Button from 'stremio/components/Button';
import useFullscreen from 'stremio/common/Fullscreen';
import usePWA from 'stremio/common/usePWA';
import PlayerClock from './PlayerClock';
import { useTranslation } from 'react-i18next';
import styles from './PlayerNavBar.less';

type HdrInfo = {
    gamma?: string;
};

type Props = {
    className?: string;
    title?: string;
    hdrInfo?: HdrInfo;
    showClock?: boolean;
    onMouseDown?: React.MouseEventHandler;
};

const PlayerNavBar = memo(({ className, title, hdrInfo, showClock, onMouseDown }: Props) => {
    const { t } = useTranslation();
    const onBack = useGoBack();
    const [fullscreen, requestFullscreen, exitFullscreen, , supported] = useFullscreen();
    const [isIOSPWA] = usePWA();

    return (
        <nav className={className} onMouseDown={onMouseDown}>
            <div className={styles['player-nav']}>
                <Button className={styles['player-button']} aria-label={t('BACK')} tabIndex={-1} onClick={onBack}>
                    <Icon className={styles['player-icon']} name={'chevron-back'} />
                </Button>
                <div className={styles['player-title-container']}>
                    {title && <span className={styles['player-title']}>{title}</span>}
                    {hdrInfo && (hdrInfo.gamma === 'pq' || hdrInfo.gamma === 'hlg') && (
                        <div className={styles['player-hdr']} title={hdrInfo.gamma === 'pq' ? 'HDR10' : 'HLG'}>
                            <Icon className={styles['player-hdr-icon']} name={'hdr'} />
                        </div>
                    )}
                </div>
                <div className={styles['player-actions']}>
                    {showClock && <PlayerClock />}
                    {!isIOSPWA && supported && (
                        <Button
                            className={styles['player-button']}
                            title={fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN')}
                            tabIndex={-1}
                            onClick={fullscreen ? exitFullscreen : requestFullscreen}
                        >
                            <Icon className={styles['player-icon']} name={fullscreen ? 'minimize' : 'maximize'} />
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    );
});

PlayerNavBar.displayName = 'PlayerNavBar';

export default PlayerNavBar;
