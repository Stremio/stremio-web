import React from 'react';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';

declare global {
    interface Window {
        __hasCheckedProfileSelection?: boolean;
    }
}

const ProfileRedirectHandler = () => {
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();

    React.useEffect(() => {
        if (profile.auth === null || window.__hasCheckedProfileSelection) {
            return;
        }

        window.__hasCheckedProfileSelection = true;

        if (userProfiles && userProfiles.length > 1) {
            const currentHash = window.location.hash.slice(1);

            if (currentHash !== '/user-profiles') {
                window.location.replace('#/user-profiles');
            }
        }
    }, [profile, userProfiles, currentProfile]);

    return null;
};

export default withCoreSuspender(ProfileRedirectHandler);

