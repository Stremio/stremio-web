// Copyright (C) 2017-2025 Smart code 203358507

import { useReducer, useCallback, useEffect } from 'react';
import { getGravatarHashFromUrl, getGravatarUrl, useAvatar } from 'stremio/common/useAvatar';

export type Data = {
    name: string;
    pin: string;
    confirmPin: string;
    selectedAvatar: number | null;
    gravatarHash: string | null;
    cloneAddons: boolean;
    canManageAddons: boolean;
};

const initialData: Data = {
    name: '',
    pin: '',
    confirmPin: '',
    selectedAvatar: null,
    gravatarHash: null,
    cloneAddons: true,
    canManageAddons: true,
};

type Props = {
    addMode: boolean;
    profile: UserProfile | undefined;
    profileId?: string;
};

type Action =
    | { type: 'field'; field: keyof Data; value: Data[keyof Data] }
    | { type: 'toggle'; field: keyof Data }
    | { type: 'avatar'; avatarIdx: number }
    | { type: 'clearPin' }
    | { type: 'reset' }
    | { type: 'profile'; profile: UserProfile };

const getProfileData = (profile: UserProfile): Data => ({
    ...initialData,
    name: profile.name,
    selectedAvatar: profile.avatar ?? null,
    gravatarHash: getGravatarHashFromUrl(profile.gravatar),
    canManageAddons: profile.canManageAddons ?? true,
});

const reducer = (state: Data, action: Action): Data => {
    switch (action.type) {
        case 'field':
            return { ...state, [action.field]: action.value };
        case 'toggle':
            return { ...state, [action.field]: !state[action.field] };
        case 'avatar':
            return { ...state, selectedAvatar: action.avatarIdx, gravatarHash: null };
        case 'clearPin':
            return { ...state, pin: '', confirmPin: '' };
        case 'reset':
            return initialData;
        case 'profile':
            return getProfileData(action.profile);
    }
};

export const useFormState = ({ addMode, profile, profileId }: Props) => {
    const [data, dispatch] = useReducer(reducer, profile && !addMode ? getProfileData(profile) : initialData);

    const handleFieldChange = useCallback((field: keyof Data) => {
        return (value: Data[keyof Data]) => {
            dispatch({ type: 'field', field, value });
        };
    }, []);

    const handleToggle = useCallback(<K extends keyof Data>(field: K) => {
        return () => {
            dispatch({ type: 'toggle', field });
        };
    }, []);

    const handleInput = useCallback((field: keyof Data) => {
        return (e: React.ChangeEvent<HTMLInputElement>) => {
            dispatch({ type: 'field', field, value: e.target.value as Data[typeof field] });
        };
    }, []);

    const handleAvatar = useCallback((avatarIdx: number) => {
        return () => dispatch({ type: 'avatar', avatarIdx });
    }, []);

    const clearPinFields = useCallback(() => {
        dispatch({ type: 'clearPin' });
    }, []);

    const resetForm = useCallback(() => {
        dispatch({ type: 'reset' });
    }, []);

    useEffect(() => {
        if (profile && !addMode) {
            dispatch({ type: 'profile', profile });
        } else {
            dispatch({ type: 'reset' });
        }
    }, [profileId, profile?.name, profile?.avatar, profile?.gravatar, profile?.canManageAddons, addMode]);

    const hasProfileChanges = (() => {
        if (addMode) {
            return data.name.trim() !== '';
        }
        if (!profile) return false;

        const checks = [
            data.name !== profile.name,
            data.selectedAvatar !== (profile.avatar ?? null),
            data.gravatarHash !== getGravatarHashFromUrl(profile.gravatar),
            data.pin !== '',
            data.confirmPin !== '',
            data.canManageAddons !== (profile.canManageAddons ?? true),
        ];

        return checks.some(Boolean);
    })();

    const hasPinChanges = data.pin !== '' || data.confirmPin !== '';

    const { avatarUrl } = useAvatar({
        profileAvatar: data.selectedAvatar !== null ? data.selectedAvatar : undefined,
        profileGravatar: getGravatarUrl(data.gravatarHash),
    });

    return {
        data,
        hasProfileChanges,
        handleFieldChange,
        handleToggle,
        handleAvatar,
        handleInput,
        clearPinFields,
        resetForm,
        avatarUrl,
        hasPinChanges,
    };
};
