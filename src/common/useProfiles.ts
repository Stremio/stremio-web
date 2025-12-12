import { useServices } from 'stremio/services';
import useModelState from './useModelState';
import { useMemo } from 'react';

const useProfiles = () => {
    const { core } = useServices();
    const ctx: Ctx = useModelState({ model: 'ctx' });

    const userProfiles = useMemo(() => {
        return ctx.userProfiles;
    }, [ctx.userProfiles]);

    const currentProfile: UserProfile | null = useMemo(() => {
        return userProfiles.find((profile: UserProfile) => profile.selected) || null;
    }, [userProfiles]);

    const createProfile = (cloneAddons: boolean, canManageAddons: boolean, name?: string, pin?: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'CreateProfile',
                args: {
                    name: name,
                    clone_addons: cloneAddons,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                },
            },
        });
        return result;
    };

    const updateProfile = (profileId: string, canManageAddons?: boolean, name?: string, pin?: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateProfile',
                args: {
                    profile_id: profileId,
                    name: name,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                },
            },
        });

        return result;
    };

    const deleteProfile = (profileId: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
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
            action: 'Ctx',
            args: {
                action: 'SwitchProfile',
                args: {
                    profile_id: profileId,
                    pin: pin,
                },
            },
        });
    };

    return {
        userProfiles,
        currentProfile,
        createProfile,
        updateProfile,
        deleteProfile,
        switchProfile,
    };
};

export default useProfiles;
