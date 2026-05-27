// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback } from 'react';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import useFullscreen from 'stremio/common/Fullscreen';
import usePWA from 'stremio/common/usePWA';
import { default as useSupporters } from 'stremio/common/useSupporters';
import { useTranslation } from 'react-i18next';
import styles from './PlayerNavBar.less';

type HdrInfo = {
    gamma?: string;
};

type Props = {
    className?: string;
    title?: string;
    hdrInfo?: HdrInfo;
    onMouseMove?: React.MouseEventHandler;
    onMouseOver?: React.MouseEventHandler;
};

const PlayerNavBar = memo(({ className, title, hdrInfo, onMouseMove, onMouseOver }: Props) => {
    const { t } = useTranslation();
    const [fullscreen, requestFullscreen, exitFullscreen, , supported] = useFullscreen();
    const [isIOSPWA] = usePWA();
    const premium = useSupporters();

    const onBack = useCallback(() => {
        window.history.back();
    }, []);

    return (
        <nav className={className} onMouseMove={onMouseMove} onMouseOver={onMouseOver}>
            <div className={styles['player-nav']}>
                <div className={styles['player-button']} onClick={onBack}>
                    <Icon className={styles['player-icon']} name={'chevron-back'} />
                </div>
                {title && (
                    <div className={styles['player-title-container']}>
                        <span className={styles['player-title']}>{title}</span>
                    </div>
                )}
                <div className={styles['player-actions']}>
                    {hdrInfo && (hdrInfo.gamma === 'pq' || hdrInfo.gamma === 'hlg') && (
                        <div className={styles['player-hdr']} title={hdrInfo.gamma === 'pq' ? 'HDR10' : 'HLG'}>
                            <Icon className={styles['player-hdr-icon']} name={'hdr'} />
                        </div>
                    )}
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
                    {premium && (
                        <Button className={styles['player-button']} href={'#/downloads'} title={t('DOWNLOADS')} tabIndex={-1}>
                            <Icon className={styles['player-icon']} name={'download'} />
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    );
});

PlayerNavBar.displayName = 'PlayerNavBar';

export default PlayerNavBar;
