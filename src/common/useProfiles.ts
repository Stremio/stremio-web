// Copyright (C) 2017-2025 Smart code 203358507

import { useMemo } from 'react';
import { useServices } from 'stremio/services';
import useModelState from './useModelState';

export const useProfiles = () => {
    const { core } = useServices();
    const ctx = useModelState({ model: 'ctx' }) as Ctx;

    const userProfiles = useMemo(() => {
        return ctx.userProfiles;
    }, [ctx.userProfiles]);

    const currentProfile = useMemo(() => {
        return userProfiles?.find((profile: UserProfile) => profile.selected);
    }, [userProfiles]);

    const createProfile = (cloneAddons: boolean, canManageAddons: boolean, name?: string, pin?: string, avatar?: number) => {
        const result = core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'CreateProfile',
                args: {
                    name: name,
                    clone_addons: cloneAddons,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                    avatar: avatar,
                },
            },
        });
        return result;
    };

    const updateProfile = (profileId: string, canManageAddons?: boolean, name?: string, pin?: string, avatar?: number) => {
        const result = core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UpdateProfile',
                args: {
                    profile_id: profileId,
                    name: name,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                    avatar: avatar,
                },
            },
        });

        return result;
    };

    const removeProfilePin = (profileId: string) => {
        const result = core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'RemovePin',
                args: {
                    profile_id: profileId
                },
            },
        });

        return result;
    };

    const deleteProfile = (profileId: string) => {
        const result = core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'DeleteProfile',
                args: {
                    profile_id: profileId,
                },
            },
        });

        return result;
    };

    const switchProfile = (profileId?: string, pin?: string) => {
        return core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'SwitchProfile',
                args: {
                    profile_id: profileId,
                    pin: pin,
                },
            },
        });
    };

    const installAddonForProfile = (profileId: string, addon: Addon) => {
        return core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'InstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
    };

    const uninstallAddonForProfile = (profileId: string, addon: Addon) => {
        return core.transport.dispatch({
            action: 'ProfilesManager',
            args: {
                action: 'UninstallAddonForProfile',
                args: {
                    profile_id: profileId,
                    addon: addon,
                },
            },
        });
    };

    return {
        userProfiles,
        currentProfile,
        createProfile,
        updateProfile,
        removeProfilePin,
        deleteProfile,
        switchProfile,
        installAddonForProfile,
        uninstallAddonForProfile,
    };
};
