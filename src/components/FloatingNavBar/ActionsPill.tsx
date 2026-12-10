// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import classnames from 'classnames';
import { default as Icon } from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import OfflineIndicator from 'stremio/components/OfflineIndicator';
import useFullscreen from 'stremio/common/Fullscreen';
import usePWA from 'stremio/common/usePWA';
import PillMenu from './PillMenu';
import { useTranslation } from 'react-i18next';
import styles from './FloatingNavBar.less';

type Props = {
    simplified?: boolean;
};

const ActionsPill = memo(({ simplified }: Props) => {
    const { t } = useTranslation();
    const [fullscreen, requestFullscreen, exitFullscreen, , supported] = useFullscreen();
    const [isIOSPWA] = usePWA();

    return (
        <div className={styles['actions']}>
            {!simplified && !isIOSPWA && supported && (
                <Button
                    className={classnames(styles['round'], styles['fullscreen-button'])}
                    aria-label={fullscreen ? t('EXIT_FULLSCREEN') : t('ENTER_FULLSCREEN')}
                    tabIndex={-1}
                    onClick={fullscreen ? exitFullscreen : requestFullscreen}
                >
                    <Icon className={styles['icon']} name={fullscreen ? 'minimize' : 'maximize'} />
                </Button>
            )}
            <OfflineIndicator className={styles['round']} iconClassName={styles['icon']} />
            <PillMenu hidden={simplified} />
        </div>
    );
});

ActionsPill.displayName = 'ActionsPill';

export default ActionsPill;
