// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useEffect, useMemo } from 'react';
import debounce from 'lodash.debounce';
import { useProfiles, useToast } from 'stremio/common';
import type { Data } from './useFormState';
import { useTranslation } from 'react-i18next';

const AUTO_SAVE_DELAY = 600;

const changed = <T,>(next: T, current: T) => {
    return next === current ? undefined : next;
};

type Props = {
    data: Data;
    addMode: boolean;
    profile: UserProfile | undefined;
    clearPinFields: () => void;
    resetForm: () => void;
    closeDeleteConfirmation: () => void;
};

export const useFormActions = ({
    data,
    addMode,
    profile,
    clearPinFields,
    resetForm,
    closeDeleteConfirmation,
}: Props) => {
    const { deleteProfile, createProfile, updateProfile, userProfiles } = useProfiles();
    const toast = useToast();
    const { t } = useTranslation();

    const navigateToMasterProfile = useCallback(() => {
        const master = userProfiles.find((p: UserProfile) => p.isMaster);
        if (master) {
            window.location.replace(`#/settings/manage-profiles/${master._id}`);
        }
    }, [userProfiles]);

    const validatePin = useCallback(() => {
        if (data.pin && data.pin !== data.confirmPin) {
            toast.show({
                type: 'error',
                title: t('USER_PROFILES_PIN_ERROR_TITLE'),
                message: t('USER_PROFILES_PIN_MATCH_ERROR'),
                timeout: 4000
            });
            clearPinFields();
            return false;
        }

        return true;
    }, [data.pin, data.confirmPin, toast, t, clearPinFields]);

    const handleCreateProfile = useCallback(() => {
        if (data.name.trim() === '') {
            return;
        }

        if (!validatePin()) {
            return;
        }

        const avatar = data.selectedAvatar !== null ? data.selectedAvatar : undefined;
        const pin = data.pin ? data.pin : undefined;

        createProfile(data.cloneAddons, data.canManageAddons, data.name, pin, avatar);
        resetForm();
        navigateToMasterProfile();
    }, [
        data,
        createProfile,
        resetForm,
        navigateToMasterProfile,
        validatePin,
    ]);

    const handleSavePin = useCallback(() => {
        if (!profile || (!data.pin && !data.confirmPin) || !validatePin()) {
            return;
        }

        const pin = data.pin ? data.pin : undefined;
        updateProfile(profile._id, undefined, undefined, pin, undefined);
        clearPinFields();
    }, [profile, data.pin, data.confirmPin, updateProfile, clearPinFields, validatePin]);

    const handleRemovePin = useCallback(() => {
        if (profile) {
            updateProfile(profile._id, undefined, undefined, '', undefined);
            clearPinFields();
        }
    }, [profile, updateProfile, clearPinFields]);

    const autoSaveProfile = useCallback(() => {
        if (!profile || addMode) {
            return;
        }

        const changes = {
            canManageAddons: changed(data.canManageAddons, profile.canManageAddons ?? true),
            name: changed(data.name, profile.name),
            avatar: changed(data.selectedAvatar, profile.avatar ?? null) ?? undefined,
        };

        if (Object.values(changes).some((value) => value !== undefined)) {
            updateProfile(profile._id, changes.canManageAddons, changes.name, undefined, changes.avatar);
        }
    }, [profile, addMode, data.name, data.selectedAvatar, data.canManageAddons, updateProfile]);

    const autoSaveProfileDebounced = useMemo(() => {
        return debounce(autoSaveProfile, AUTO_SAVE_DELAY);
    }, [autoSaveProfile]);

    useEffect(() => {
        if (!addMode) {
            autoSaveProfileDebounced();
        }

        return autoSaveProfileDebounced.cancel;
    }, [addMode, autoSaveProfileDebounced]);

    const handleDelete = useCallback(() => {
        if (profile) {
            deleteProfile(profile._id);
            closeDeleteConfirmation();
            navigateToMasterProfile();
        }
    }, [profile, closeDeleteConfirmation, deleteProfile, navigateToMasterProfile]);

    return {
        handleCreateProfile,
        handleSavePin,
        handleRemovePin,
        handleDelete,
    };
};
