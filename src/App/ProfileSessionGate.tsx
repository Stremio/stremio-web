// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useProfile, withCoreSuspender } from 'stremio/common';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(false);
    const authKeyRef = React.useRef(profile?.auth?.key);

    const markProfileSessionAuthed = React.useCallback(() => {
        setProfileSessionAuthed(true);
    }, []);

    React.useEffect(() => {
        const prevKey = authKeyRef.current;
        const newKey = profile?.auth?.key;
        authKeyRef.current = newKey;

        if (profile?.auth === null || profile?.auth === undefined) {
            setProfileSessionAuthed(false);
        } else if (!prevKey && newKey) {
            setProfileSessionAuthed(true);
        } else if (prevKey && prevKey !== newKey) {
            setProfileSessionAuthed(true);
        }
    }, [profile?.auth]);

    return (
        <>
            <ServicesToaster onProfileSwitched={markProfileSessionAuthed} />
            <ProfilePinGate
                isProfileSessionAuthed={isProfileSessionAuthed}
                onProfileSessionAuthed={markProfileSessionAuthed}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
