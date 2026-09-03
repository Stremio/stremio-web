// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import { useCore } from 'stremio/core';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'focusin', 'click'];

const isProfileGateBypassRoute = (pathname: string) => pathname === '/downloads';
const isPlayerRoute = (pathname: string) => pathname.startsWith('/player/');

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const core = useCore();
    const profile = useProfile();
    const location = useLocation();
    const navigate = useNavigate();
    const { userProfiles, currentProfile } = useProfiles();
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(false);
    const authKeyRef = React.useRef(profile?.auth?.key);
    const profileSwitchKeepsRouteRef = React.useRef(false);
    const lastActivityRef = React.useRef(Date.now());

    const profileLockApplies =
        profile?.hasPremium === true &&
        (
            (userProfiles?.length ?? 0) > 1 ||
            currentProfile?.hasPin === true
        );
    const profileSessionRequired = profileLockApplies && !isProfileSessionAuthed;
    const profileSessionActive =
        profileSessionRequired &&
        !isProfileGateBypassRoute(location.pathname);
    profileSwitchKeepsRouteRef.current = profileSessionActive && isPlayerRoute(location.pathname);

    const profileLockTimeout = profile?.settings?.profileLockTimeout ?? 0;
    const idleLockArmed = isProfileSessionAuthed && profileLockApplies && profileLockTimeout > 0;
    const onPlayerRoute = isPlayerRoute(location.pathname);

    const markProfileSessionAuthed = React.useCallback(() => {
        lastActivityRef.current = Date.now();
        setProfileSessionAuthed(true);
    }, []);

    const onProfileSwitched = React.useCallback(() => {
        markProfileSessionAuthed();
        return profileSwitchKeepsRouteRef.current;
    }, [markProfileSessionAuthed]);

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

    React.useEffect(() => {
        if (!idleLockArmed) return;

        let hiddenAt = document.hidden ? Date.now() : Infinity;
        let timer = 0;

        const tick = () => {
            if (onPlayerRoute) return;
            const remaining = profileLockTimeout - (Date.now() - lastActivityRef.current);
            if (remaining <= 0) {
                setProfileSessionAuthed(false);
            } else {
                timer = window.setTimeout(tick, remaining);
            }
        };
        const onActivity = () => {
            lastActivityRef.current = Date.now();
        };
        const onPlayerState = (models: string[]) => {
            if (models.includes('player')) onActivity();
        };
        const onVisibilityChange = () => {
            if (document.hidden) {
                hiddenAt = Date.now();
                return;
            }
            lastActivityRef.current = Math.min(lastActivityRef.current, hiddenAt);
            window.clearTimeout(timer);
            tick();
        };

        ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, onActivity, { capture: true, passive: true }));
        document.addEventListener('visibilitychange', onVisibilityChange);
        core.on('state', onPlayerState);
        tick();

        return () => {
            window.clearTimeout(timer);
            ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity, { capture: true }));
            document.removeEventListener('visibilitychange', onVisibilityChange);
            core.off('state', onPlayerState);
        };
    }, [core, idleLockArmed, profileLockTimeout, onPlayerRoute]);

    return (
        <>
            <FloatingNavBarContainer forceSimplified={profileSessionActive} />
            <ServicesToaster onProfileSwitched={onProfileSwitched} />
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
