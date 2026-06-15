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
    const [isOffline, setIsOffline] = React.useState(() => navigator.onLine === false);
    const [downloadsAccess, setDownloadsAccess] = React.useState(false);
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
        !(downloadsAccess && isOfflineAccessRoute(location.pathname));

    const markProfileSessionAuthed = React.useCallback(() => {
        setProfileSessionAuthed(true);
    }, []);

    const onRequestDownloads = React.useCallback(() => {
        setDownloadsAccess(true);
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

    React.useEffect(() => {
        const updateOnlineStatus = () => {
            setIsOffline(navigator.onLine === false);
        };

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        const onlineStatusPoll = setInterval(updateOnlineStatus, 5000);

        return () => {
            window.removeEventListener('online', updateOnlineStatus);
            window.removeEventListener('offline', updateOnlineStatus);
            clearInterval(onlineStatusPoll);
        };
    }, []);

    return (
        <>
            <FloatingNavBarContainer forceSimplified={profileSessionActive} />
            <ServicesToaster onProfileSwitched={markProfileSessionAuthed} />
            <ProfilePinGate
                active={profileSessionActive}
                isOffline={isOffline}
                onRequestDownloads={onRequestDownloads}
                onProfileSessionAuthed={markProfileSessionAuthed}
            >
                {children}
            </ProfilePinGate>
        </>
    );
};

export default withCoreSuspender(ProfileSessionGate);
