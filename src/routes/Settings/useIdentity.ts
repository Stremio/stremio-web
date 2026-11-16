// Copyright (C) 2017-2026 Smart code 203358507

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAvatar } from 'stremio/common/useAvatar';
import { useProfiles } from 'stremio/common/useProfiles';

const useIdentity = (profile: Profile) => {
    const { t } = useTranslation();
    const { currentProfile } = useProfiles();
    const usesProfiles = profile.hasPremium;

    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        profileGravatar: currentProfile?.gravatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth,
    });

    const name = useMemo(() => {
        if (!profile.auth) return t('ANONYMOUS_USER');

        if (usesProfiles && currentProfile?.name && !currentProfile.isMaster) return currentProfile.name;

        return profile.auth.user.email;
    }, [t, profile.auth, usesProfiles, currentProfile?.name, currentProfile?.isMaster]);

    return { name, avatarUrl, currentProfile, usesProfiles };
};

export default useIdentity;
