// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useProfile, useProfiles, useProfileLock, withCoreSuspender } from 'stremio/common';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const isProfileGateBypassRoute = (pathname: string) => pathname === '/downloads';
const isPlayerRoute = (pathname: string) => pathname.startsWith('/player/');

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const location = useLocation();
    const navigate = useNavigate();
    const { userProfiles, currentProfile } = useProfiles();
    const profileSwitchKeepsRouteRef = React.useRef(false);
    const downloadsBypassRef = React.useRef(false);

    const profileLockApplies =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        );
    const { locked, unlock } = useProfileLock(profileLockApplies);
    const profileSessionRequired = profileLockApplies && locked;
    downloadsBypassRef.current = isProfileGateBypassRoute(location.pathname) ?
        profileSessionRequired :
        downloadsBypassRef.current && isPlayerRoute(location.pathname);
    const profileSessionActive =
        profileSessionRequired &&
        !downloadsBypassRef.current;
    profileSwitchKeepsRouteRef.current = profileSessionActive && isPlayerRoute(location.pathname);

    const onProfileSwitched = React.useCallback(() => {
        unlock();
        return profileSwitchKeepsRouteRef.current;
    }, [unlock]);

    const onRequestDownloads = React.useCallback(() => {
        navigate('/downloads');
    }, [navigate]);

    return (
        <>
            <FloatingNavBarContainer forceSimplified={profileSessionActive} />
            <ServicesToaster onProfileSwitched={onProfileSwitched} />
            <ProfilePinGate
                active={profileSessionActive}
                onRequestDownloads={onRequestDownloads}
                onProfileSessionAuthed={unlock}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
