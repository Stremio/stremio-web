// Copyright (C) 2017-2025 Smart code 203358507

import { useCallback, useEffect, useRef, useState } from 'react';
import { useCore } from 'stremio/core';
import useProfile from './useProfile';
import useSettings from './useSettings';

const ACTIVITY_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'focusin', 'click'];
const PLAYING_EVENTS = ['PlayerPlaying', 'TraktPlaying'];
const PAUSED_EVENTS = ['TraktPaused', 'PlayerEnded', 'PlayerStopped'];

const isUnlockedOnStartup = ({ profileLockTimeout, profileLockLastActivity }: Settings) => {
    if (profileLockTimeout === null) return true;
    if (!profileLockTimeout || !profileLockLastActivity) return false;
    return Date.now() - Date.parse(profileLockLastActivity) < profileLockTimeout;
};

const useProfileLock = (enabled: boolean) => {
    const core = useCore();
    const profile = useProfile();
    const [settings, updateSettings] = useSettings();
    const [locked, setLocked] = useState(() => !isUnlockedOnStartup(settings));
    const authKeyRef = useRef(profile?.auth?.key);
    const lastActivityRef = useRef(Date.parse(settings.profileLockLastActivity ?? '') || Date.now());
    const settingsRef = useRef(settings);
    const updateSettingsRef = useRef(updateSettings);
    settingsRef.current = settings;
    updateSettingsRef.current = updateSettings;

    const timeout = enabled && !locked ? settings.profileLockTimeout : 0;

    const persist = useCallback((lastActivity: number | null) => {
        const profileLockLastActivity = lastActivity === null ? null : new Date(lastActivity).toISOString();
        if (settingsRef.current.profileLockLastActivity === profileLockLastActivity) return;
        updateSettingsRef.current({
            ...settingsRef.current,
            profileLockLastActivity
        });
    }, []);

    const lock = useCallback(() => {
        persist(null);
        setLocked(true);
    }, [persist]);

    const unlock = useCallback(() => {
        lastActivityRef.current = Date.now();
        persist(lastActivityRef.current);
        setLocked(false);
    }, [persist]);

    useEffect(() => {
        const prevKey = authKeyRef.current;
        const newKey = profile?.auth?.key;
        authKeyRef.current = newKey;

        if (profile?.auth === null || profile?.auth === undefined) {
            lock();
        } else if (!prevKey && newKey) {
            unlock();
        } else if (prevKey && prevKey !== newKey) {
            unlock();
        }
    }, [profile?.auth, lock, unlock]);

    useEffect(() => {
        if (!timeout) return;

        let hiddenAt = document.hidden ? Date.now() : Infinity;
        let playing = false;
        let timer = 0;

        const persistActivity = () => persist(lastActivityRef.current);
        const tick = () => {
            if (playing) return;
            const remaining = timeout - (Date.now() - lastActivityRef.current);
            if (remaining <= 0) {
                lock();
            } else {
                timer = window.setTimeout(tick, remaining);
            }
        };
        const onActivity = () => {
            lastActivityRef.current = Date.now();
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
                persistActivity();
                return;
            }
            lastActivityRef.current = Math.min(lastActivityRef.current, hiddenAt);
            window.clearTimeout(timer);
            tick();
        };

        ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, onActivity, { capture: true, passive: true }));
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', persistActivity);
        core.on('event', onPlayerEvent);
        tick();

        return () => {
            window.clearTimeout(timer);
            ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity, { capture: true }));
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', persistActivity);
            core.off('event', onPlayerEvent);
        };
    }, [core, timeout, lock, persist]);

    return { locked, unlock };
};

export default useProfileLock;
