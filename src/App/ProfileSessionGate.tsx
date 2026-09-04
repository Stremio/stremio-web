// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useProfile, useProfiles, withCoreSuspender } from 'stremio/common';
import { useCore } from 'stremio/core';
import FloatingNavBarContainer from 'stremio/components/FloatingNavBar/FloatingNavBarContainer';
import ServicesToaster from './ServicesToaster';
import ProfilePinGate from './ProfilePinGate';

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'focusin', 'click'];
const PLAYING_EVENTS = ['PlayerPlaying', 'TraktPlaying'];
const PAUSED_EVENTS = ['TraktPaused', 'PlayerEnded', 'PlayerStopped'];
const LAST_ACTIVITY_STORAGE_KEY = 'profileLockLastActivity';
const PERSIST_ACTIVITY_INTERVAL = 60000;

const readLastActivity = () => Number(window.localStorage.getItem(LAST_ACTIVITY_STORAGE_KEY)) || 0;
const writeLastActivity = (at: number) => {
    if (at) {
        window.localStorage.setItem(LAST_ACTIVITY_STORAGE_KEY, `${at}`);
    } else {
        window.localStorage.removeItem(LAST_ACTIVITY_STORAGE_KEY);
    }
};

const isProfileGateBypassRoute = (pathname: string) => pathname === '/downloads';
const isPlayerRoute = (pathname: string) => pathname.startsWith('/player/');

const ProfileSessionGate = ({ children }: { children: React.ReactNode }) => {
    const core = useCore();
    const profile = useProfile();
    const location = useLocation();
    const navigate = useNavigate();
    const { userProfiles, currentProfile } = useProfiles();
    const profileLockTimeout = profile?.settings?.profileLockTimeout === undefined ? 0 : profile.settings.profileLockTimeout;
    const [storedLastActivity] = React.useState(readLastActivity);
    const [isProfileSessionAuthed, setProfileSessionAuthed] = React.useState(() =>
        profileLockTimeout === null ||
        (profileLockTimeout > 0 && Date.now() - storedLastActivity < profileLockTimeout)
    );
    const authKeyRef = React.useRef(profile?.auth?.key);
    const profileSwitchKeepsRouteRef = React.useRef(false);
    const lastActivityRef = React.useRef(storedLastActivity || Date.now());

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

    const idleLockTimeout = isProfileSessionAuthed && profileLockApplies && profileLockTimeout ? profileLockTimeout : 0;

    const markProfileSessionAuthed = React.useCallback(() => {
        lastActivityRef.current = Date.now();
        writeLastActivity(lastActivityRef.current);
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
        if (!idleLockTimeout) return;

        let hiddenAt = document.hidden ? Date.now() : Infinity;
        let persistedAt = 0;
        let playing = false;
        let timer = 0;

        const persist = () => {
            persistedAt = Date.now();
            writeLastActivity(lastActivityRef.current);
        };
        const tick = () => {
            if (playing) return;
            const remaining = idleLockTimeout - (Date.now() - lastActivityRef.current);
            if (remaining <= 0) {
                writeLastActivity(0);
                setProfileSessionAuthed(false);
            } else {
                timer = window.setTimeout(tick, remaining);
            }
        };
        const onActivity = () => {
            lastActivityRef.current = Date.now();
            if (lastActivityRef.current - persistedAt > PERSIST_ACTIVITY_INTERVAL) persist();
        };
        const onPlayerEvent = (name: string) => {
            if (PLAYING_EVENTS.includes(name)) {
                playing = true;
                onActivity();
            } else if (PAUSED_EVENTS.includes(name) && playing) {
                playing = false;
                onActivity();
                window.clearTimeout(timer);
                tick();
            }
        };
        const onVisibilityChange = () => {
            if (document.hidden) {
                hiddenAt = Date.now();
                persist();
                return;
            }
            lastActivityRef.current = Math.min(lastActivityRef.current, hiddenAt);
            window.clearTimeout(timer);
            tick();
        };

        ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, onActivity, { capture: true, passive: true }));
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', persist);
        core.on('event', onPlayerEvent);
        tick();

        return () => {
            window.clearTimeout(timer);
            ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity, { capture: true }));
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', persist);
            core.off('event', onPlayerEvent);
        };
    }, [core, idleLockTimeout]);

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
