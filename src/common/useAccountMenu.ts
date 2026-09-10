import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useCore } from 'stremio/core';
import useProfile from './useProfile';
import { useProfiles } from './useProfiles';
import useAvatar from './useAvatar';
import usePlayUrl from './usePlayUrl';
import useToast from './Toast/useToast';

const useAccountMenu = (onClose: () => void) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { transport } = useCore();
    const profile = useProfile();
    const { currentProfile } = useProfiles();
    const { handlePlayUrl } = usePlayUrl();
    const toast = useToast();
    const { avatarUrl } = useAvatar({
        profileAvatar: currentProfile?.avatar,
        profileGravatar: currentProfile?.gravatar,
        userAvatar: profile.auth?.user?.avatar,
        anonymous: !profile.auth,
    });
    const profileName = !profile.auth ? t('ANONYMOUS_USER') :
        profile.hasPremium && currentProfile?.name ? currentProfile.name : profile.auth.user.email;
    const showAddons = !(profile.hasPremium && currentProfile?.canManageAddons === false);
    const canManageProfiles = profile.hasPremium && profile.auth !== null && !profile.auth.user.parent_id;

    const logout = useCallback(() => {
        transport.dispatch({ action: 'Ctx', args: { action: 'Logout' } });
        onClose();
    }, [transport, onClose]);
    const handleAuth = useCallback(() => {
        if (profile.auth !== null) {
            logout();
        } else {
            onClose();
            navigate('/intro');
        }
    }, [profile.auth, logout, navigate, onClose]);
    const playClipboard = useCallback(async () => {
        onClose();
        try {
            const text = await navigator.clipboard.readText();
            if (!await handlePlayUrl(text)) {
                toast.show({ type: 'error', title: 'Clipboard does not contain a valid URL or magnet link.', timeout: 5000 });
            }
        } catch (error) {
            console.error(error);
        }
    }, [handlePlayUrl, toast, onClose]);

    return { profile, avatarUrl, profileName, showAddons, canManageProfiles, logout, handleAuth, playClipboard };
};

export default useAccountMenu;
