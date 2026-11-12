// Copyright (C) 2017-2026 Smart code 203358507

const isProfileLockAvailable = (profile: Profile, userProfiles: UserProfiles | undefined, currentProfile: UserProfile | undefined) => {
    return profile.hasPremium === true &&
        currentProfile?.isMaster === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        );
};

export default isProfileLockAvailable;
