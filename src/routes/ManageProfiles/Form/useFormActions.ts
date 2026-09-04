// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useEffect } from 'react';
import { useProfiles, useToast } from 'stremio/common';
import { getGravatarHashFromUrl } from 'stremio/common/useAvatar';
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
            window.location.replace(`#/manage-profiles/${master._id}`);
        }
    }, [userProfiles]);

    const validatePin = useCallback(() => {
        const pin = data.pin.join('');
        if (pin && pin !== data.confirmPin.join('')) {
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
        const pin = data.pin.join('') || undefined;

        createProfile(data.cloneAddons, data.canManageAddons, data.name, pin, avatar, data.gravatarHash ?? undefined);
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
        if (!profile || (!data.pin.some(Boolean) && !data.confirmPin.some(Boolean)) || !validatePin()) {
            return;
        }

        const pin = data.pin.join('') || undefined;
        updateProfile(profile._id, undefined, undefined, pin, undefined);
        clearPinFields();
    }, [profile, data.pin, data.confirmPin, updateProfile, clearPinFields, validatePin]);

    const handleRemovePin = useCallback(() => {
        if (profile) {
            updateProfile(profile._id, undefined, undefined, '', undefined);
            clearPinFields();
        }
    }, [profile, updateProfile, clearPinFields]);

    const profileId = profile?._id;
    const profileName = profile?.name;
    const profileAvatar = profile?.avatar;
    const profileGravatar = profile?.gravatar;
    const profileCanManageAddons = profile?.canManageAddons;

    useEffect(() => {
        if (!profileId || addMode) {
            return;
        }

        const changes = {
            canManageAddons: changed(data.canManageAddons, profileCanManageAddons ?? true),
            name: changed(data.name, profileName),
            avatar: changed(data.selectedAvatar, profileAvatar ?? null) ?? undefined,
            gravatarHash: changed(data.gravatarHash ?? '', getGravatarHashFromUrl(profileGravatar) ?? ''),
        };

        if (!Object.values(changes).some((value) => value !== undefined)) {
            return;
        }

        const timeout = setTimeout(() => {
            updateProfile(profileId, changes.canManageAddons, changes.name, undefined, changes.avatar, changes.gravatarHash);
        }, AUTO_SAVE_DELAY);

        return () => clearTimeout(timeout);
    }, [profileId, profileName, profileAvatar, profileGravatar, profileCanManageAddons, addMode, data.name, data.selectedAvatar, data.gravatarHash, data.canManageAddons, updateProfile]);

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
