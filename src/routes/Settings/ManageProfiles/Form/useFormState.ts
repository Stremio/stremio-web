// Copyright (C) 2017-2025 Smart code 203358507

import { useState, useCallback, useEffect } from 'react';
import { useAvatar } from 'stremio/common/useAvatar';

export type Data = {
    name: string;
    pin: string;
    confirmPin: string;
    selectedAvatar: number | null;
    cloneAddons: boolean;
    canManageAddons: boolean;
};

const initialData: Data = {
    name: '',
    pin: '',
    confirmPin: '',
    selectedAvatar: null,
    cloneAddons: true,
    canManageAddons: true,
};

type Props = {
    addMode: boolean;
    profile: UserProfile | undefined;
    profileId?: string;
};

export const useFormState = ({ addMode, profile, profileId }: Props) => {
    const [data, setData] = useState<Data>(() =>
        profile && !addMode
            ? { ...initialData, name: profile.name, selectedAvatar: profile.avatar ?? null, canManageAddons: profile.canManageAddons ?? true }
            : initialData
    );

    const updateField = useCallback((field: keyof Data, value: Data[keyof Data]) => {
        setData((prev) => ({ ...prev, [field]: value }));
    }, [setData]);

    const handleFieldChange = useCallback((field: keyof Data) => {
        return (value: Data[keyof Data]) => {
            updateField(field, value);
        };
    }, [updateField]);

    const handleToggle = useCallback(<K extends keyof Data>(field: K) => {
        return () => {
            setData((prev) => ({ ...prev, [field]: !prev[field] as Data[K] }));
        };
    }, [setData]);

    const handleInput = useCallback((field: keyof Data) => {
        return (e: React.ChangeEvent<HTMLInputElement>) => {
            updateField(field, e.target.value as Data[typeof field]);
        };
    }, [updateField]);

    const handleAvatar = useCallback((avatarIdx: number) => {
        return () => updateField('selectedAvatar', avatarIdx);
    }, [updateField]);

    const clearPinFields = useCallback(() => {
        setData((prev) => ({ ...prev, pin: '', confirmPin: '' }));
    }, [setData]);

    const resetForm = useCallback(() => {
        setData(initialData);
    }, [setData]);

    // Sync form state when profile changes
    useEffect(() => {
        if (profile && !addMode) {
            setData((prev) => ({
                ...prev,
                name: profile.name,
                selectedAvatar: profile.avatar !== undefined ? profile.avatar : null,
                pin: '',
                confirmPin: '',
                canManageAddons: profile.canManageAddons ?? true,
            }));
        } else {
            setData(initialData);
        }
    }, [profileId, profile?.name, profile?.avatar, profile?.canManageAddons, addMode]);

    const hasProfileChanges = (() => {
        if (addMode) {
            return data.name.trim() !== '';
        }
        if (!profile) return false;

        const currentAvatar = data.selectedAvatar;
        const profileAvatar = profile.avatar !== undefined ? profile.avatar : null;

        const checks = [
            data.name !== profile.name,
            currentAvatar !== profileAvatar,
            data.pin !== '',
            data.confirmPin !== '',
            data.canManageAddons !== (profile.canManageAddons ?? true),
        ];

        return checks.some(Boolean);
    })();

    const hasPinChanges = data.pin !== '' || data.confirmPin !== '';

    const { avatarUrl } = useAvatar({
        profileAvatar: data.selectedAvatar !== null ? data.selectedAvatar : undefined,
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
