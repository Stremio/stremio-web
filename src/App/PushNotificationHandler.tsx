// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useRef } from 'react';
import { useServices } from 'stremio/services';

const LAST_CHECKED_KEY = 'push_notifications_last_checked';
const ONE_HOUR_MS = 3_600_000;

const parseEpisodeLabel = (videoId: string): string | null => {
    const parts = videoId.split(':');
    if (parts.length >= 3) {
        const season = parseInt(parts[parts.length - 2]);
        const episode = parseInt(parts[parts.length - 1]);
        if (!isNaN(season) && !isNaN(episode)) {
            return `S${String(season).padStart(2, '0')}E${String(episode).padStart(2, '0')}`;
        }
    }
    return null;
};

const getLastChecked = (): number => {
    const stored = localStorage.getItem(LAST_CHECKED_KEY);
    return stored ? parseInt(stored, 10) || 0 : 0;
};

const setLastChecked = (timestamp: number): void => {
    localStorage.setItem(LAST_CHECKED_KEY, String(timestamp));
};

type CoreEvent = {
    event: string;
    args?: unknown;
};

type ContinueWatchingItem = {
    _id: string;
    name: string;
};

const PushNotificationHandler = (): null => {
    const { core } = useServices();
    const settingsRef = useRef<{ pushNotifications: boolean }>({ pushNotifications: false });

    useEffect(() => {
        core.transport.getState('ctx').then((ctx: Ctx) => {
            settingsRef.current = { pushNotifications: ctx.profile.settings.pushNotifications };
        });
    }, []);

    useEffect(() => {
        const onCoreEvent = async ({ event }: CoreEvent) => {
            if (event === 'SettingsUpdated') {
                const ctx: Ctx = await core.transport.getState('ctx');
                settingsRef.current = { pushNotifications: ctx.profile.settings.pushNotifications };
                return;
            }

            if (event !== 'NotificationsPushedToStorage') return;
            if (!settingsRef.current.pushNotifications) return;
            if (!('Notification' in window) || Notification.permission !== 'granted') return;

            const swReg = await navigator.serviceWorker?.ready;
            if (!swReg?.active) return;

            const ctx: Ctx = await core.transport.getState('ctx');
            const { items } = ctx.notifications;
            if (!items) return;

            const lastChecked = getLastChecked();
            const now = Date.now();

            // Build metaId → name map from ContinueWatchingPreview
            const nameMap: Record<string, string> = {};
            try {
                const cwp = await core.transport.getState('ContinueWatchingPreview');
                for (const item of (cwp?.items ?? []) as ContinueWatchingItem[]) {
                    if (item._id && item.name) nameMap[item._id] = item.name;
                }
            } catch { /* proceed without names */ }

            for (const [metaId, notifications] of Object.entries(items)) {
                for (const item of notifications) {
                    const releasedMs = Date.parse(item.videoReleased);
                    if (isNaN(releasedMs)) continue;
                    // Only notify for episodes released after our last check and at least 1 hour ago
                    if (releasedMs <= lastChecked) continue;
                    if (now - releasedMs < ONE_HOUR_MS) continue;

                    const seriesName = nameMap[metaId] ?? metaId;
                    const episodeLabel = parseEpisodeLabel(item.videoId);
                    const body = episodeLabel ? `${seriesName} — ${episodeLabel}` : seriesName;

                    swReg.active.postMessage({
                        type: 'SHOW_NOTIFICATION',
                        payload: {
                            title: 'New Episode Aired',
                            body,
                            icon: '/images/icon_196x196.png',
                            tag: `stremio-ep-${item.videoId}`,
                            data: { deepLink: `/#/detail/series/${metaId}/${item.videoId}` },
                        },
                    });
                }
            }

            setLastChecked(now);
        };

        core.transport.on('CoreEvent', onCoreEvent);
        return () => { core.transport.off('CoreEvent', onCoreEvent); };
    }, []);

    return null;
};

export default PushNotificationHandler;
