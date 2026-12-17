// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useNavigate } from 'react-router';
import { useProfile, useProfiles, useProfileLock, withCoreSuspender } from 'stremio/common';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const navigate = useNavigate();
    const profile = useProfile();
    const { userProfiles, currentProfile, profilesAvailable } = useProfiles();
    const profileSwitchKeepsRouteRef = React.useRef(false);
    const sessionProfileIdRef = React.useRef<string | null>(profile.auth?.user?._id ?? null);

    const profileLockApplies =
        profilesAvailable &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        );
    const { locked, unlock } = useProfileLock(profileLockApplies);
    const profileSessionActive = profileLockApplies && (locked || currentProfile?.locked === true);
    profileSwitchKeepsRouteRef.current = profileSessionActive;
    if (!profileSessionActive) {
        sessionProfileIdRef.current = profile.auth?.user?._id ?? null;
    }

    const onProfileSwitched = React.useCallback((nextUid?: string | null) => {
        const sameProfile = Boolean(nextUid) && nextUid === sessionProfileIdRef.current;
        const keepRoute = profileSwitchKeepsRouteRef.current && sameProfile;
        sessionProfileIdRef.current = nextUid ?? null;
        if (!keepRoute) {
            navigate('/', { replace: true });
        }
        unlock();
    }, [navigate, unlock]);

    return (
        <>
            <FloatingNavBarContainer forceSimplified={profileSessionActive} />
            <ServicesToaster onProfileSwitched={onProfileSwitched} />
            <ProfilePinGate
                active={profileSessionActive}
                onProfileSessionAuthed={unlock}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
