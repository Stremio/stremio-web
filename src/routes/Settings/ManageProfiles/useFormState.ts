// Copyright (C) 2017-2025 Smart code 203358507

import { useReducer, useCallback, useMemo } from 'react';
import { getGravatarHashFromUrl, getGravatarUrl, useAvatar } from 'stremio/common/useAvatar';

export type Data = {
    name: string;
    pin: string[];
    confirmPin: string[];
    selectedAvatar: number | null;
    gravatarHash: string | null;
    cloneAddons: boolean;
    canManageAddons: boolean;
};

const initialData: Data = {
    name: '',
    pin: ['', '', '', ''],
    confirmPin: ['', '', '', ''],
    selectedAvatar: null,
    gravatarHash: null,
    cloneAddons: true,
    canManageAddons: true,
};

type Props = {
    addMode: boolean;
    profile: UserProfile | undefined;
};

type Action =
    | { type: 'field'; field: keyof Data; value: Data[keyof Data] }
    | { type: 'toggle'; field: keyof Data; value: Data[keyof Data] }
    | { type: 'avatar'; avatarIdx: number }
    | { type: 'clearPin' }
    | { type: 'reset' };

const getProfileData = (profile: UserProfile): Data => ({
    ...initialData,
    name: profile.name,
    selectedAvatar: profile.avatar ?? null,
    gravatarHash: getGravatarHashFromUrl(profile.gravatar),
    canManageAddons: profile.canManageAddons ?? true,
});

const reducer = (state: Partial<Data>, action: Action): Partial<Data> => {
    switch (action.type) {
        case 'field':
            return { ...state, [action.field]: action.value };
        case 'toggle':
            return { ...state, [action.field]: !(state[action.field] ?? action.value) };
        case 'avatar':
            return { ...state, selectedAvatar: action.avatarIdx, gravatarHash: null };
        case 'clearPin':
            return { ...state, pin: initialData.pin, confirmPin: initialData.confirmPin };
        case 'reset':
            return {};
    }
};

export const useFormState = ({ addMode, profile }: Props) => {
    const [fields, dispatch] = useReducer(reducer, {});
    const data: Data = useMemo(() => ({
        ...(profile && !addMode ? getProfileData(profile) : initialData),
        ...fields,
    }), [profile, addMode, fields]);

    const handleFieldChange = useCallback((field: keyof Data) => {
        return (value: Data[keyof Data]) => {
            dispatch({ type: 'field', field, value });
        };
    }, []);

    const handleToggle = useCallback(<K extends keyof Data>(field: K) => {
        return () => {
            dispatch({ type: 'toggle', field, value: data[field] });
        };
    }, [data]);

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

    const hasProfileChanges = (() => {
        if (addMode) {
            return data.name.trim() !== '';
        }
        if (!profile) return false;

        const checks = [
            data.name !== profile.name,
            data.selectedAvatar !== (profile.avatar ?? null),
            data.gravatarHash !== getGravatarHashFromUrl(profile.gravatar),
            data.pin.some(Boolean),
            data.confirmPin.some(Boolean),
            data.canManageAddons !== (profile.canManageAddons ?? true),
        ];

        return checks.some(Boolean);
    })();

    const hasPinChanges = data.pin.some(Boolean) || data.confirmPin.some(Boolean);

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
