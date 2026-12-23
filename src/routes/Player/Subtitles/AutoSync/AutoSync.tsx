// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { languages } from 'stremio/common';
import type { AutoSyncMenuProps, AutoSyncState, SubtitleTrack } from '../../useSubtitles.types';
import SyncButton from '../SyncButton';

const LABELS: Record<AutoSyncState, string> = {
    'preparing': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'idle': 'PLAYER_SUBTITLES_AUTO_SYNC',
    'syncing': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCING',
    'synced': 'PLAYER_SUBTITLES_AUTO_SYNC_SYNCED',
    'in-sync': 'PLAYER_SUBTITLES_AUTO_SYNC_IN_SYNC',
    'no-match': 'PLAYER_SUBTITLES_AUTO_SYNC_NO_MATCH',
    'error': 'TRY_AGAIN',
};

type Props = AutoSyncMenuProps & {
    alternative?: SubtitleTrack,
    onSelect: (track: SubtitleTrack) => void,
};

const AutoSync = ({ state, onClick, alternative, onSelect }: Props) => {
    const { t } = useTranslation();

    if (alternative) {
        return <SyncButton label={t('PLAYER_SUBTITLES_AUTO_SYNC_USE_LANGUAGE', { language: languages.label(alternative.lang) })}
            onClick={() => onSelect(alternative)} />;
    }

    const success = state === 'synced' || state === 'in-sync';
    let icon = 'rotate';
    if (success) icon = 'checkmark';
    if (state === 'error') icon = 'reset';
    return (
        <SyncButton label={t(LABELS[state])} icon={state === 'no-match' ? undefined : icon}
            accent={state === 'idle' || state === 'error' || state === 'syncing'} success={success}
            disabled={state === 'no-match'} preparing={state === 'preparing'} busy={state === 'syncing'} onClick={onClick} />
    );
};

export default AutoSync;
