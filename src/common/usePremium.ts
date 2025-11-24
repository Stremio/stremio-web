// import { useServices } from 'stremio/services';
import useProfile from './useProfile';

const usePremium = () => {
    // const { core } = useServices();
    const profile = useProfile();
    const premiumExpire = profile.auth?.user.premium_expire;
    let isPremium = false;

    const isMasterAccount = !profile.auth?.user.parentId;

    if (premiumExpire) {
        const expiresIn = new Date(premiumExpire);
        const currentTime = new Date();
        isPremium = expiresIn.getTime() > currentTime.getTime();
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const authenticateProfile = (profile_id: string, pin: string) => {
        // return core.transport.dispatch({
        //     action: 'Ctx',
        //     args: {
        //         action: 'AuthenticateProfile',
        //         args: {
        //             profile_id,
        //             pin
        //         }
        //     }
        // });

        // eslint-disable-next-line no-console
        console.log('Authenticating profile');
        return Promise.resolve();
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const createProfile = (profile_name: string, addon_collection: any[], birthday: Date, avatar: string, profile_pin: string) => {
        // return core.transport.dispatch({
        //     action: 'Ctx',
        //     args: {
        //         action: 'CreateProfile',
        //         args: {
        //             profile_name,
        //             birthday,
        //             avatar,
        //             addon_collection,
        //             profile_pin,
        //         }
        //     }
        // });

        // eslint-disable-next-line no-console
        console.log(`Creating profile for ${profile_name}`);
        return Promise.resolve();
    };

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const updateProfile = (profile_id: string, profile_name: string, avatar: string, profile_pin: string) => {
        // return core.transport.dispatch({
        //     action: 'Ctx',
        //     args: {
        //         action: 'UpdateProfile',
        //         args: {
        //             profile_id,
        //             profile_name,
        //             avatar,
        //             profile_pin,
        //         }
        //     }
        // });

        // eslint-disable-next-line no-console
        console.log(`Editing profile for ${profile_name}`);
        return Promise.resolve();
    };

    const deleteProfile = (profile_id: string) => {
        // return core.transport.dispatch({
        //     action: 'Ctx',
        //     args: {
        //         action: 'DeleteProfile',
        //         args: {
        //             profile_id,
        //         }
        //     }
        // });

        // eslint-disable-next-line no-console
        console.log(`Deleting profile with ID ${profile_id}`);
        return Promise.resolve();
    };

    return {
        isPremium,
        isMasterAccount,
        userProfiles: profile.userProfiles,
        authenticateProfile,
        createProfile,
        updateProfile,
        deleteProfile
    };
};

export default usePremium;
