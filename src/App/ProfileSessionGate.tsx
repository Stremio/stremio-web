// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const isOfflineAccessRoute = (pathname: string) => /^\/(?:downloads|player\/)/.test(pathname);

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const location = useLocation();
    const navigate = useNavigate();
    const { userProfiles, currentProfile } = useProfiles();
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(false);
    const authKeyRef = React.useRef(profile?.auth?.key);

    const profileSessionRequired =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        ) &&
        !isProfileSessionAuthed;
    const profileSessionActive =
        profileSessionRequired &&
        !isOfflineAccessRoute(location.pathname);

    const markProfileSessionAuthed = React.useCallback(() => {
        setProfileSessionAuthed(true);
    }, []);

    const onRequestDownloads = React.useCallback(() => {
        navigate('/downloads');
    }, [navigate]);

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
            <FloatingNavBarContainer forceSimplified={profileSessionRequired} />
            <ServicesToaster onProfileSwitched={markProfileSessionAuthed} />
            <ProfilePinGate
                active={profileSessionActive}
                onRequestDownloads={onRequestDownloads}
                onProfileSessionAuthed={markProfileSessionAuthed}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
