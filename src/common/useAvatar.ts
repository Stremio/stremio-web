// Copyright (C) 2017-2025 Smart code 203358507

import { useMemo } from 'react';
import { useProfiles } from './useProfiles';

const PROFILE_AVATAR_BASE_URL = 'https://www.stremio.com/images/';

export const getAvatarUrl = (avatarIdx?: number) => {
    if (avatarIdx === undefined || avatarIdx < 0 || avatarIdx > 11) return null;

    // testing only change to use const
    return require(`/images/avatar-${avatarIdx}.png`);
};

type Props = {
    profileAvatar?: number;
    userAvatar?: string;
    anonymous?: boolean;
};

type Result = {
    avatarUrl: string | null;
};

export const useAvatar = ({ profileAvatar, userAvatar, anonymous = false }: Props): Result => {
    return useMemo(() => {
        if (anonymous) {
            return {
                avatarUrl: require('/images/anonymous.png'),
            };
        }

        if (userAvatar) {
            return {
                avatarUrl: userAvatar,
            };
        }

        const profileAvatarUrl = getAvatarUrl(profileAvatar);
        if (profileAvatarUrl) {
            return {
                avatarUrl: profileAvatarUrl,
            };
        }

        return {
            avatarUrl: require('/images/default_avatar.png'),
        };
    }, [profileAvatar, userAvatar, anonymous]);
};

export const useCurrentProfileAvatar = (): Result => {
    const { currentProfile } = useProfiles();

    return useAvatar({
        profileAvatar: currentProfile?.avatar,
    });
};

export default useAvatar;
