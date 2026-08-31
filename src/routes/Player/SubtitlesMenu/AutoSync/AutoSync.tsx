// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import type { AutoSyncMenuProps as Props } from '../../useSubtitles.types';
import styles from './AutoSync.less';

const AutoSync = ({ status, disabled, onSync }: Props) => {
    const { t } = useTranslation();
    const loading = status === 'loading';
    const retry = status === 'no_evidence' || status === 'error';

    return (
        <Button
            className={classNames(styles['auto-sync-button'], { [styles['loading']]: loading })}
            title={t('PLAYER_SUBTITLES_AUTO_SYNC')}
            disabled={disabled || loading}
            onClick={onSync}
        >
            <Icon className={styles['icon']} name={'cloud-sync'} />
            <div className={styles['label']}>
                {
                    loading ?
                        t('PLAYER_SUBTITLES_AUTO_SYNC_WORKING')
                        :
                        retry ?
                            t('TRY_AGAIN')
                            :
                            t('PLAYER_SUBTITLES_AUTO_SYNC')
                }
            </div>
        </Button>
    );
};

export default React.memo(AutoSync);
