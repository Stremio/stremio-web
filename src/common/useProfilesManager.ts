// Copyright (C) 2017-2025 Smart code 203358507

import { useMemo } from 'react';
import useModelState from 'stremio/common/useModelState';

type ProfilesManagerState = {
    profiles: UserProfile[];
    selected: {
        profile_id?: string;
    };
    selectable?: {
        profiles: {
            profile: UserProfile;
            selected: boolean;
        }[];
    };
    profileData: {
        profile: UserProfile;
        contentSettings: ContentSetting[];
    };
};

const useProfilesManager = (profileId: string): ProfilesManagerState => {
    const action = useMemo(() => ({
        action: 'Load',
        args: {
            model: 'ProfilesManager',
            args: { profile_id: profileId },
        },
    }), [profileId]);

    return useModelState({
        action: action,
        model: 'profiles_manager'
    }) as ProfilesManagerState;
};

export default useProfilesManager;
