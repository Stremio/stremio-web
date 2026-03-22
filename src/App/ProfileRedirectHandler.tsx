import React from 'react';
import { useProfiles, useProfileSessionAuth, withCoreSuspender } from 'stremio/common';

const ProfileRedirectHandler = () => {
    const { userProfiles } = useProfiles();
    const { isProfileSessionAuthed } = useProfileSessionAuth();
    const hasChecked = React.useRef(false);

    React.useEffect(() => {
        if (hasChecked.current || isProfileSessionAuthed) {
            return;
        }

        hasChecked.current = true;

        if (userProfiles && userProfiles.length > 1) {
            const currentHash = window.location.hash.slice(1);

            if (currentHash !== '/settings/user-profiles') {
                window.location.replace('#/settings/user-profiles');
            }
        }
    }, [userProfiles, isProfileSessionAuthed]);

    return null;
};

export default withCoreSuspender(ProfileRedirectHandler);
