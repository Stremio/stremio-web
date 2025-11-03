// import { useServices } from 'stremio/services';
import useProfile from './useProfile';

const usePremium = () => {
    // const { core } = useServices();
    const profile = useProfile();
    const premiumExpire = profile.auth?.user.premium_expire;
    let isPremium = false;

    // TODO: use this flag temporarily
    const isMasterAccount = true;

    if (premiumExpire) {
        const expiresIn = new Date(premiumExpire);
        const currentTime = new Date();
        isPremium = expiresIn.getTime() > currentTime.getTime();
    }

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
        console.log('Authenticating profile');
        return Promise.resolve();
    };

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

        console.log(`Creating profile for ${profile_name}`);
        return Promise.resolve();
    };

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
