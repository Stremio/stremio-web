// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useMemo, type SyntheticEvent } from 'react';
import { useProfiles } from './useProfiles';
import useProfile from './useProfile';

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
    const { hasPremium } = useProfile();

    return useMemo(() => {
        if (anonymous) {
            return {
                avatarUrl: require('/assets/images/anonymous.png'),
            };
        }

        if (profileAvatar !== undefined) {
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
            avatarUrl: hasPremium ? require('/assets/images/avatar_fallback.png') : require('/assets/images/default_avatar.png'),
        };
    }, [profileAvatar, userAvatar, anonymous]);
};

export const useAvatarFallback = () => {
    const { hasPremium } = useProfile();
    const fallbackUrl = hasPremium ? require('/assets/images/avatar_fallback.png') : require('/assets/images/default_avatar.png');

    return useCallback((event: SyntheticEvent<HTMLImageElement>) => {
        const img = event.currentTarget;
        if (img.dataset.fallback) return;
        img.dataset.fallback = 'true';
        img.src = fallbackUrl;
    }, [fallbackUrl]);
};

export const useCurrentProfileAvatar = (): Result => {
    const { currentProfile } = useProfiles();

    return useAvatar({
        profileAvatar: currentProfile?.avatar,
    });
};

export default useAvatar;
