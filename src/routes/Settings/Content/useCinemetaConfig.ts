// Copyright (C) 2017-2026 Smart code 203358507

import { useCallback } from 'react';
import { usePlatform } from 'stremio/common';
import { useProfiles } from 'stremio/common/useProfiles';

const CINEMETA_CONFIG_URL = 'https://cinemeta-config.strem.io';

const useCinemetaConfig = (profile: Profile) => {
    const platform = usePlatform();
    const { userProfiles, currentProfile } = useProfiles();

    return useCallback(() => {
        if (!profile.auth) return;

        if (currentProfile?.isMaster) {
            const url = new URL('/profiles/', CINEMETA_CONFIG_URL);
            url.searchParams.set('key', profile.auth.key);
            platform.openExternal(url.toString());
            return;
        }

        const profileId = currentProfile?._id;
        const masterProfileId = userProfiles?.find((userProfile: UserProfile) => userProfile.isMaster)?._id ?? profile.auth.user.parent_id;
        const masterKey = profile.masterKey;

        if (!profileId || !masterKey || !masterProfileId) {
            platform.openExternal(CINEMETA_CONFIG_URL);
            return;
        }

        const url = new URL('/configure/', CINEMETA_CONFIG_URL);
        url.searchParams.set('key', profile.auth.key);
        url.searchParams.set('profile', profileId);
        url.searchParams.set('masterKey', masterKey);
        url.searchParams.set('masterProfileId', masterProfileId);
        platform.openExternal(url.toString());
    }, [profile.auth, profile.masterKey, userProfiles, currentProfile?._id, currentProfile?.isMaster, platform]);
};

export default useCinemetaConfig;
