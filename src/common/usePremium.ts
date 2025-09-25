import useProfile from './useProfile';

const usePremium = () => {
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

    return {
        isPremium,
        isMasterAccount,
    };
};

export default usePremium;
