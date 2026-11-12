// Copyright (C) 2017-2026 Smart code 203358507

import { useProfile } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';
import isProfileLockAvailable from './isProfileLockAvailable';

const useProfileLockAvailable = () => {
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();

    return isProfileLockAvailable(profile, userProfiles, currentProfile);
};

export default useProfileLockAvailable;
