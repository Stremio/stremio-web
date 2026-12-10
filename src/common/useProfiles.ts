// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useMemo } from 'react';
import useModelState from './useModelState';
import { useCore } from 'stremio/core';

export type ImportSource =
    | { type: 'Login', email: string, password: string, facebook?: boolean }
    | { type: 'Apple', token: string, sub: string, email: string, name: string };

export type ImportTarget =
    | { type: 'New', name: string, pin: string | null, avatar: number | null, gravatar_hash: string | null, can_manage_addons: boolean }
    | { type: 'Existing', profile_id: string };

export const useProfiles = () => {
    const { transport } = useCore();
    const ctx = useModelState({ model: 'ctx', action: null }) as Ctx;

    const userProfiles = useMemo(() => {
        return ctx.userProfiles;
    }, [ctx.userProfiles]);

    const currentProfile = useMemo(() => {
        return userProfiles?.find((profile: UserProfile) => profile.selected);
    }, [userProfiles]);

    const profilesAvailable = ctx.profile.features.profiles || (userProfiles?.length ?? 0) > 1;
    const maxProfiles = ctx.profile.auth?.user?.features?.profiles ?? (ctx.profile.hasPremium ? 6 : 1);

    const createProfile = useCallback((cloneAddons: boolean, canManageAddons: boolean, name?: string, pin?: string, avatar?: number, gravatarHash?: string) => {
        const result = transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'CreateProfile',
                args: {
                    name: name,
                    clone_addons: cloneAddons,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                    avatar: avatar,
                    gravatar_hash: gravatarHash,
                },
            },
        });
        return result;
    }, [transport]);

    const updateProfile = useCallback((profileId: string, canManageAddons?: boolean, name?: string, pin?: string, avatar?: number, gravatarHash?: string) => {
        const result = transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UpdateProfile',
                args: {
                    profile_id: profileId,
                    name: name,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                    avatar: avatar,
                    gravatar_hash: gravatarHash,
                },
            },
        });

        return result;
    }, [transport]);

    const deleteProfile = useCallback((profileId: string) => {
        const result = transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'DeleteProfile',
                args: {
                    profile_id: profileId,
                },
            },
        });

        return result;
    }, [transport]);

    const importAccount = useCallback((source: ImportSource, target: ImportTarget) => {
        return transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'ImportAccount',
                args: {
                    source,
                    target,
                },
            },
        });
    }, [transport]);

    const switchProfile = useCallback((profileId?: string, pin?: string) => {
        return transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'SwitchProfile',
                args: {
                    profile_id: profileId,
                    pin: pin,
                },
            },
        });
    }, [transport]);

    const installAddonForProfile = useCallback((profileId: string, addon: Addon) => {
        return transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'InstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
    }, [transport]);

    const uninstallAddonForProfile = useCallback((profileId: string, addon: Addon) => {
        return transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UninstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
    }, [transport]);

    return {
        userProfiles,
        currentProfile,
        profilesAvailable,
        maxProfiles,
        createProfile,
        updateProfile,
        deleteProfile,
        importAccount,
        switchProfile,
        installAddonForProfile,
        uninstallAddonForProfile,
    };
};
