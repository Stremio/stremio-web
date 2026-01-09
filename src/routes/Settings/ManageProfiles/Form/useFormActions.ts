// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback } from 'react';
import { useProfiles } from 'stremio/common';
import type { Data } from './useFormState';

type Props = {
    data: Data;
    addMode: boolean;
    profile: UserProfile | undefined;
    clearPinFields: () => void;
    resetForm: () => void;
    closeConfirmation: () => void;
};

export const useFormActions = ({
    data,
    addMode,
    profile,
    clearPinFields,
    resetForm,
    closeConfirmation,
}: Props) => {
    const { deleteProfile, createProfile, updateProfile, userProfiles } = useProfiles();

    const navigateToMasterProfile = useCallback(() => {
        const master = userProfiles.find((p: UserProfile) => p.isMaster);
        if (master) {
            window.location.hash = `#/settings/manage-profiles/${master._id}`;
        }
    }, [userProfiles]);

    const handleSave = useCallback(() => {
        if (data.pin && data.pin !== data.confirmPin) {
            console.error('Pins do not match');
            return;
        }

        const avatar = data.selectedAvatar !== null ? data.selectedAvatar : undefined;

        if (addMode) {
            createProfile(data.cloneAddons, data.canManageAddons, data.name, data.pin, avatar);
            resetForm();
            navigateToMasterProfile();
        } else if (profile) {
            updateProfile(profile._id, data.canManageAddons, data.name, data.pin, avatar);
            clearPinFields();
        }
    }, [
        data,
        addMode,
        profile,
        createProfile,
        updateProfile,
        clearPinFields,
        resetForm,
        navigateToMasterProfile,
    ]);

    const handleDelete = useCallback(() => {
        if (profile) {
            deleteProfile(profile._id);
            closeConfirmation();
            navigateToMasterProfile();
        }
    }, [profile, closeConfirmation, deleteProfile, navigateToMasterProfile]);

    return {
        handleSave,
        handleDelete,
    };
};
