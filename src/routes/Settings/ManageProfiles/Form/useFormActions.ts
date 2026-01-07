// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback } from 'react';
import { useProfiles } from 'stremio/common';
import type { Data } from './useFormState';

type Props = {
    data: Data;
    isAddNewProfile: boolean;
    profile: UserProfile | undefined;
    clearPinFields: () => void;
    resetForm: () => void;
    closeDeleteConfirmation: () => void;
};

export const useFormActions = ({
    data,
    isAddNewProfile,
    profile,
    clearPinFields,
    resetForm,
    closeDeleteConfirmation,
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

        if (isAddNewProfile) {
            createProfile(data.cloneAddons, data.canManageAddons, data.name, data.pin);
            // Clear form state immediately after profile creation to reset PIN fields
            resetForm();
            navigateToMasterProfile();
        } else if (profile) {
            updateProfile(profile._id, data.canManageAddons, data.name, data.pin);
            // Clear PIN fields after successful update
            clearPinFields();
        }
    }, [
        data,
        isAddNewProfile,
        profile,
        createProfile,
        updateProfile,
        clearPinFields,
        resetForm,
        navigateToMasterProfile,
    ]);

    const handleDeleteConfirm = useCallback(() => {
        if (profile) {
            deleteProfile(profile._id);
            closeDeleteConfirmation();
            navigateToMasterProfile();
        }
    }, [profile, closeDeleteConfirmation, deleteProfile, navigateToMasterProfile]);

    return {
        handleSave,
        handleDeleteConfirm,
    };
};
