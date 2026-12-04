// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect } from 'react';
import useLiveRef from 'stremio/common/useLiveRef';
import { useProfiles } from 'stremio/common/useProfiles';
import { useCore } from 'stremio/core';

type Counts = { libraryItems: number, addons: number };

const SIGN_IN_CODES = [1, 2, 73];

export type ImportResult = {
    profileId: string,
    imported: Counts,
    skipped: Counts,
};

type Props = {
    onImported: (result: ImportResult) => void,
    onFailed: (signIn: boolean) => void,
};

const useAccountImport = ({ onImported, onFailed }: Props) => {
    const core = useCore();
    const { importAccount } = useProfiles();
    const handlers = useLiveRef({ onImported, onFailed });

    useEffect(() => {
        const onCoreEvent = (name: string, data: object) => {
            if (name !== 'AccountImported') return;

            const { profile_id, imported, skipped } = data as { profile_id: string, imported: Counts, skipped: Counts };
            handlers.current.onImported({ profileId: profile_id, imported, skipped });
        };
        const onCoreError = (source: CoreEvent, error: CoreEventError) => {
            if (source.event !== 'AccountImportFailed') return;

            handlers.current.onFailed(error.type === 'API' && SIGN_IN_CODES.includes(error.code));
        };

        core.on('event', onCoreEvent);
        core.on('error', onCoreError);
        return () => {
            core.off('event', onCoreEvent);
            core.off('error', onCoreError);
        };
    }, [core, handlers]);

    return importAccount;
};

export default useAccountImport;
