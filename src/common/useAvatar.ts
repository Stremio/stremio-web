// Copyright (C) 2017-2025 Smart code 203358507

import { useMemo } from 'react';
import { useProfiles } from './useProfiles';

const PROFILE_AVATAR_BASE_URL = 'https://www.stremio.com/images/avatars/avatar';

export const getAvatarUrl = (avatarIdx?: number) => {
    if (avatarIdx === undefined || avatarIdx < 0 || avatarIdx > 11) return null;

    return `${PROFILE_AVATAR_BASE_URL}-${avatarIdx}.png`;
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

        if (profileAvatar) {
            const profileAvatarUrl = getAvatarUrl(profileAvatar);
            if (profileAvatarUrl) {
                return {
                    avatarUrl: profileAvatarUrl,
                };
            }
        }

        if (userAvatar) {
            return {
                avatarUrl: userAvatar,
            };
        }

        return {
            avatarUrl: require('/images/avatar_fallback.png'),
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
