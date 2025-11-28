import { useServices } from 'stremio/services';
import useModelState from './useModelState';
import { useMemo } from 'react';

const useProfiles = () => {
    const { core } = useServices();
    const ctx: Ctx = useModelState({ model: 'ctx' });

    const userProfiles = useMemo(() => {
        return ctx.userProfiles;
    }, [ctx.userProfiles]);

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

    const updateProfile = (profile_id: string, canManageAddons?: boolean, name?: string, pin?: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateProfile',
                args: {
                    profile_id: profile_id,
                    name: name,
                    pin: pin,
                    can_manage_addons: canManageAddons,
                },
            },
        });

        return result;
    };

    const deleteProfile = (profile_id: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'DeleteProfile',
                args: {
                    profile_id,
                },
            },
        });

        return result;
    };

    const switchProfile = (profile_id?: string, pin?: string) => {
        return core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'SwitchProfile',
                args: {
                    profile_id: profile_id,
                    pin: pin,
                },
            },
        });
    };

    return {
        userProfiles,
        createProfile,
        updateProfile,
        deleteProfile,
        switchProfile,
    };
};

export default useProfiles;
