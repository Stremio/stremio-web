// Copyright (C) 2017-2025 Smart code 203358507

import { useState, useCallback, useEffect } from 'react';

export type Data = {
    name: string;
    pin: string;
    confirmPin: string;
    selectedAvatar: string | number;
    cloneAddons: boolean;
    canManageAddons: boolean;
};

const initialData: Data = {
    name: '',
    pin: '',
    confirmPin: '',
    selectedAvatar: 0,
    cloneAddons: true,
    canManageAddons: true,
};

type Props = {
    profile: UserProfile | undefined;
    isAddNewProfile: boolean;
    profileId?: string;
};

export const useFormState = ({ profile, isAddNewProfile, profileId }: Props) => {
    const [data, setData] = useState<Data>(() =>
        profile && !isAddNewProfile
            ? { ...initialData, name: profile.name, selectedAvatar: profile.avatar || 0, canManageAddons: profile.canManageAddons ?? true }
            : initialData
    );

    const updateField = useCallback((field: keyof Data, value: Data[keyof Data]) => {
        setData((prev) => ({ ...prev, [field]: value }));
    }, []);

    const handleFieldChange = useCallback((field: keyof Data) => {
        return (value: Data[keyof Data]) => {
            updateField(field, value);
        };
    }, [updateField]);

    const handleToggle = useCallback(<K extends keyof Data>(field: K) => {
        return () => {
            setData((prev) => ({ ...prev, [field]: !prev[field] as Data[K] }));
        };
    }, []);

    const handleInput = useCallback((field: keyof Data) => {
        return (e: React.ChangeEvent<HTMLInputElement>) => {
            updateField(field, e.target.value as Data[typeof field]);
        };
    }, [updateField]);

    const handleAvatar = useCallback((idx: number) => {
        return () => updateField('selectedAvatar', idx);
    }, [updateField]);

    const clearPinFields = useCallback(() => {
        setData((prev) => ({ ...prev, pin: '', confirmPin: '' }));
    }, []);

    const resetForm = useCallback(() => {
        setData(initialData);
    }, []);

    // Sync form state when profile changes
    useEffect(() => {
        if (profile && !isAddNewProfile) {
            // TODO: fix avatar in ManageProfiles
            setData((prev) => ({
                ...prev,
                name: profile.name,
                selectedAvatar: 0,
                pin: '',
                confirmPin: '',
                canManageAddons: profile.canManageAddons ?? true,
            }));
        } else {
            setData(initialData);
        }
    }, [profileId, profile, isAddNewProfile]);

    const hasChanges = (() => {
        if (isAddNewProfile) {
            return data.name.trim() !== '';
        }
        if (!profile) return false;

        const checks = [
            data.name !== profile.name,
            data.selectedAvatar !== 0, // TODO: fix this when avatar logic is confirmed
            data.pin !== '',
            data.confirmPin !== '',
            data.canManageAddons !== (profile.canManageAddons ?? true)
        ];

        return checks.some(Boolean);
    })();

    const selectedAvatar = (() => {
        const chosenAvatar = require(`/images/avatar-${data.selectedAvatar}.png`);
        return typeof profile?.avatar === 'string' && profile.avatar === chosenAvatar ? profile.avatar : chosenAvatar;
    })();

    return {
        data,
        hasChanges,
        selectedAvatar,
        handleFieldChange,
        handleToggle,
        handleAvatar,
        handleInput,
        clearPinFields,
        resetForm,
    };
};
