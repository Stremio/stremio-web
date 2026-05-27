// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(false);
    const authKeyRef = React.useRef(profile?.auth?.key);

    const profileSessionActive =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        ) &&
        !isProfileSessionAuthed;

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
            <FloatingNavBarContainer forceSimplified={profileSessionActive} />
            <ServicesToaster onProfileSwitched={markProfileSessionAuthed} />
            <ProfilePinGate
                active={profileSessionActive}
                onProfileSessionAuthed={markProfileSessionAuthed}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
