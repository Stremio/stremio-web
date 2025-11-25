import { useServices } from 'stremio/services';
import { useMemo } from 'react';

const useProfiles = (ctx: Ctx) => {
    const { core } = useServices();

    const userProfiles = useMemo(() => {
        return ctx?.userProfiles || [];
    }, [ctx?.userProfiles]);

    const createProfile = (clone_addons: boolean, name?: string, pin?: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'CreateProfile',
                args: {
                    name: name,
                    clone_addons,
                    pin: pin,
                },
            },
        });
        return result;
    };

    const updateProfile = (profile_id: string, name?: string, pin?: string) => {
        const result = core.transport.dispatch({
            action: 'Ctx',
            args: {
                action: 'UpdateProfile',
                args: {
                    profile_id: profile_id,
                    name: name,
                    pin: pin,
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
