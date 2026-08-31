// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useMemo, type SyntheticEvent } from 'react';
import { useProfiles } from './useProfiles';
import useProfile from './useProfile';

const PROFILE_AVATAR_BASE_URL = 'https://www.stremio.com/images/avatars/avatar';
const GRAVATAR_BASE_URL = 'https://gravatar.com/avatar';
const GRAVATAR_HASH_PATTERN = /^[0-9a-f]{64}$/;

export const getAvatarUrl = (avatarIdx?: number) => {
    if (avatarIdx === undefined || avatarIdx < 0 || avatarIdx > 11) return null;

    return `${PROFILE_AVATAR_BASE_URL}-${avatarIdx}.png`;
};

export const getGravatarUrl = (hash?: string | null) => {
    if (!hash || !GRAVATAR_HASH_PATTERN.test(hash)) return null;

    return `${GRAVATAR_BASE_URL}/${hash}?s=512&r=g&d=404`;
};

export const getGravatarHashFromUrl = (value?: string) => {
    if (!value) return null;

    try {
        const url = new URL(value);
        const match = url.pathname.match(/^\/avatar\/([0-9a-f]{64})(?:\.[a-z]+)?$/i);
        if (url.protocol !== 'https:' || !/(^|\.)gravatar\.com$/.test(url.hostname) || !match) {
            return null;
        }

        return match[1].toLowerCase();
    } catch {
        return null;
    }
};

export const hashGravatarEmail = async (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalizedEmail));

    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

type Props = {
    profileAvatar?: number;
    profileGravatar?: string | null;
    userAvatar?: string;
    anonymous?: boolean;
};

type Result = {
    avatarUrl: string | null;
};

export const useAvatar = ({ profileAvatar, profileGravatar, userAvatar, anonymous = false }: Props): Result => {
    const { hasPremium } = useProfile();

    return useMemo(() => {
        if (anonymous) {
            return {
                avatarUrl: require('/assets/images/anonymous.png'),
            };
        }

        const profileAvatarUrl = getAvatarUrl(profileAvatar);
        const validatedGravatarUrl = getGravatarUrl(getGravatarHashFromUrl(profileGravatar ?? undefined));
        if (validatedGravatarUrl) {
            const gravatarUrl = new URL(validatedGravatarUrl);
            const fallbackUrl = profileAvatarUrl ?? userAvatar;
            if (fallbackUrl) {
                gravatarUrl.searchParams.set('d', fallbackUrl);
            }

            return {
                avatarUrl: gravatarUrl.toString(),
            };
        }

        if (profileAvatar !== undefined) {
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
    }, [profileAvatar, profileGravatar, userAvatar, anonymous]);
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
        profileGravatar: currentProfile?.gravatar,
    });
};

export default useAvatar;
