// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfiles, type ImportSource } from 'stremio/common/useProfiles';
import useAccountImport, { type ImportResult } from './useAccountImport';

export const NEW_PROFILE = 'add';

type Step = 'target' | 'sign-in' | 'importing' | 'done';

type Props = {
    profiles: UserProfile[],
    canAdd: boolean,
    initialTarget?: string,
};

const useImportFlow = ({ profiles, canAdd, initialTarget }: Props) => {
    const { t } = useTranslation();
    const { switchProfile } = useProfiles();
    const [target, setTarget] = useState(() => {
        const profile = profiles.find((profile) => profile._id === initialTarget && !profile.locked);
        if (profile) return profile._id;

        return initialTarget === NEW_PROFILE && canAdd ? NEW_PROFILE : '';
    });
    const [step, setStep] = useState<Step>(() => target !== '' && target !== NEW_PROFILE ? 'sign-in' : 'target');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [source, setSource] = useState<ImportSource | null>(null);
    const [result, setResult] = useState<ImportResult | null>(null);

    const importAccount = useAccountImport({
        onImported: (imported) => {
            setSource(null);
            setEmail('');
            setPassword('');
            setResult(imported);
            setStep('done');
        },
        onFailed: (signIn) => {
            setSource(null);
            if (signIn) setPassword('');
            setStep('sign-in');
        },
    });

    const onPick = useCallback((id: string) => {
        if (!profiles.some((profile) => profile._id === id && profile.locked)) {
            setTarget(id);
        }
    }, [profiles]);

    const onContinue = useCallback(() => setStep('sign-in'), []);
    const onChange = useCallback(() => setStep('target'), []);

    const onSignedIn = useCallback((signedIn: ImportSource) => {
        setSource(signedIn);
        setStep('importing');
        importAccount(signedIn, target === NEW_PROFILE ?
            { type: 'New', name: name.trim(), pin: null, avatar: null, gravatar_hash: null, can_manage_addons: true }
            :
            { type: 'Existing', profile_id: target });
    }, [target, name, importAccount]);

    const onImport = useCallback(() => {
        if (email.trim() !== '' && password !== '') {
            onSignedIn({ type: 'Login', email: email.trim(), password });
        }
    }, [email, password, onSignedIn]);

    const targetProfile = profiles.find((profile) => profile._id === target);
    const resultProfile = profiles.find((profile) => profile._id === result?.profileId);
    const targetName = targetProfile?.name ?? name.trim();
    const skipped = result ? result.skipped.libraryItems + result.skipped.addons : 0;
    const lead = {
        'target': null,
        'sign-in': t('SETTINGS_IMPORT_ACCOUNT_SIGN_IN_LEAD'),
        'importing': t('SETTINGS_IMPORT_ACCOUNT_COPYING'),
        'done': skipped > 0 ? t('SETTINGS_IMPORT_ACCOUNT_DONE_SKIPPED', { count: skipped }) : null,
    }[step];

    const onSwitch = useCallback(() => {
        if (result) switchProfile(result.profileId);
    }, [result, switchProfile]);

    return {
        step,
        lead,
        target,
        name,
        email,
        password,
        sourceEmail: source?.email ?? '',
        targetProfile,
        targetName,
        result,
        canSwitch: !(resultProfile?.selected || resultProfile?.hasPin),
        onPick,
        onName: setName,
        onEmail: setEmail,
        onPassword: setPassword,
        onContinue,
        onChange,
        onSignedIn,
        onImport,
        onSwitch,
    };
};

export default useImportFlow;
