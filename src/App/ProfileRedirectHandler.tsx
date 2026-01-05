import React from 'react';
import { useProfiles, withCoreSuspender } from 'stremio/common';

declare global {
    interface Window {
        __hasCheckedProfileSelection?: boolean;
    }
}

const ProfileRedirectHandler = () => {
    const { userProfiles, currentProfile } = useProfiles();

    React.useEffect(() => {
        if (window.__hasCheckedProfileSelection) {
            return;
        }

        window.__hasCheckedProfileSelection = true;

        if (userProfiles && userProfiles.length > 1) {
            const currentHash = window.location.hash.slice(1);

            if (currentHash !== '/settings/user-profiles') {
                window.location.replace('#/settings/user-profiles');
            }
        }
    }, [userProfiles, currentProfile]);

    return null;
};

export default withCoreSuspender(ProfileRedirectHandler);

