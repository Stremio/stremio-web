// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import type { AutoSyncMenuProps, AutoSyncState } from '../../useSubtitles.types';
import SyncButton from '../SyncButton';
import styles from './AutoSync.less';

const LABELS: Record<AutoSyncState, string> = {
    'preparing': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'idle': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'syncing': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCING',
    'synced': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCED',
    'in-sync': 'PLAYER_SUBTITLES_AUTO_SYNC_IN_SYNC',
    'no-match': 'PLAYER_SUBTITLES_AUTO_SYNC_NO_MATCH',
    'error': 'TRY_AGAIN',
};

const ICONS: Partial<Record<AutoSyncState, string>> = {
    'preparing': 'rotate',
    'idle': 'rotate',
    'synced': 'checkmark',
    'in-sync': 'checkmark',
    'error': 'reset',
};

type Props = AutoSyncMenuProps & {
    className?: string,
    success: boolean,
};

const ENABLED_STATES: AutoSyncState[] = ['idle', 'error'];

const AutoSync = ({ className, state, success, onClick }: Props) => {
    const { t } = useTranslation();

    return (
        <SyncButton
            className={classNames(className, styles['auto-sync-button'], styles[state], { [styles['success']]: success })}
            iconClassName={styles['icon']}
            icon={ICONS[state]}
            label={t(LABELS[state])}
            title={t('PLAYER_SUBTITLES_AUTO_SYNC')}
            preparing={state === 'preparing'}
            disabled={!ENABLED_STATES.includes(state)}
            busy={state === 'syncing'}
            onClick={onClick}
        >
            {state === 'syncing' ? <div className={styles['spinner']} /> : null}
        </SyncButton>
    );
};

export default React.memo(AutoSync);
