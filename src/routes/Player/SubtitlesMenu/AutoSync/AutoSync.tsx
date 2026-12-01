// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { languages } from 'stremio/common';
import { Button } from 'stremio/components';
import type { AutoSyncMenuProps, AutoSyncState } from '../../useSubtitles.types';
import styles from './AutoSync.less';

const LABELS: Record<AutoSyncState, string> = {
    'preparing': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'idle': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'syncing': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCING',
    'synced': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCED',
    'in-sync': 'PLAYER_SUBTITLES_AUTO_SYNC_IN_SYNC',
    'other-language': 'PLAYER_SUBTITLES_AUTO_SYNC_USE_LANGUAGE',
    'no-match': 'PLAYER_SUBTITLES_AUTO_SYNC_NO_MATCH',
    'error': 'TRY_AGAIN',
};

const ICONS: Partial<Record<AutoSyncState, string>> = {
    'preparing': 'rotate',
    'idle': 'rotate',
    'synced': 'checkmark',
    'in-sync': 'checkmark',
    'other-language': 'rotate',
    'error': 'reset',
};

type Props = AutoSyncMenuProps & {
    success: boolean,
};

const ENABLED_STATES: AutoSyncState[] = ['idle', 'other-language', 'error'];

const AutoSync = ({ state, language, success, onClick }: Props) => {
    const { t } = useTranslation();
    const icon = ICONS[state];

    return (
        <Button
            className={classNames(styles['auto-sync-button'], styles[state], { [styles['success']]: success })}
            title={state === 'preparing' ? t('LOADING') : t('PLAYER_SUBTITLES_AUTO_SYNC')}
            disabled={!ENABLED_STATES.includes(state)}
            aria-busy={state === 'preparing' || state === 'syncing'}
            onClick={onClick}
        >
            {state === 'syncing' ? <div className={styles['spinner']} /> : null}
            {icon ? <Icon className={styles['icon']} name={icon} /> : null}
            <div className={styles['label']}>
                {t(LABELS[state], { language: language && languages.label(language) })}
            </div>
        </Button>
    );
};

export default React.memo(AutoSync);
