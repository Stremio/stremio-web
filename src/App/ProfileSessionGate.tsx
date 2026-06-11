// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const isOfflineAccessRoute = () => /^#?\/(?:downloads(?:$|\?)|player\/)/.test(window.location.hash);

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const profile = useProfile();
    const { userProfiles, currentProfile } = useProfiles();
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(false);
    const [isOffline, setIsOffline] = React.useState(() => navigator.onLine === false);
    const [offlineAccessRouteActive, setOfflineAccessRouteActive] = React.useState(isOfflineAccessRoute);
    const authKeyRef = React.useRef(profile?.auth?.key);

    const profileSessionRequired =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        ) &&
        !isProfileSessionAuthed;
    const downloadsOfflineAccess = profileSessionRequired && isOffline && offlineAccessRouteActive;
    const profileSessionActive = profileSessionRequired && !downloadsOfflineAccess;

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

    React.useEffect(() => {
        const updateOnlineStatus = () => {
            const isOffline = navigator.onLine === false;
            setIsOffline(isOffline);
            if (isOffline) {
                setProfileSessionAuthed(false);
            }
        };
        const updateRoute = () => {
            setOfflineAccessRouteActive(isOfflineAccessRoute());
        };

        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        window.addEventListener('hashchange', updateRoute);
        const onlineStatusPoll = setInterval(updateOnlineStatus, 5000);

        return () => {
            window.removeEventListener('online', updateOnlineStatus);
            window.removeEventListener('offline', updateOnlineStatus);
            window.removeEventListener('hashchange', updateRoute);
            clearInterval(onlineStatusPoll);
        };
    }, []);

    React.useEffect(() => {
        if (profileSessionRequired && isOffline && !offlineAccessRouteActive) {
            window.location.replace('#/downloads');
        }
    }, [profileSessionRequired, isOffline, offlineAccessRouteActive]);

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
