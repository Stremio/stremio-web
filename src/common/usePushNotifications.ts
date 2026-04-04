// Copyright (C) 2017-2026 Smart code 203358507

import { useState, useCallback, useEffect } from 'react';

const SUPPORTED = typeof window !== 'undefined'
    && 'Notification' in window
    && 'serviceWorker' in navigator;

const usePushNotifications = () => {
    const [permission, setPermission] = useState<NotificationPermission>(
        SUPPORTED ? Notification.permission : 'denied',
    );

    useEffect(() => {
        if (!SUPPORTED) return;

        const sync = () => setPermission(Notification.permission);
        document.addEventListener('visibilitychange', sync);
        return () => document.removeEventListener('visibilitychange', sync);
    }, []);

    const requestPermission = useCallback(async (): Promise<NotificationPermission> => {
        if (!SUPPORTED) return 'denied';
        const result = await Notification.requestPermission();
        setPermission(result);
        return result;
    }, []);

    return { supported: SUPPORTED, permission, requestPermission } as const;
};

export default usePushNotifications;
