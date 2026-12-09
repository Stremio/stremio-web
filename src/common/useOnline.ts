// Copyright (C) 2017-2026 Smart code 203358507

import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);

    return () => {
        window.removeEventListener('online', onChange);
        window.removeEventListener('offline', onChange);
    };
};

const getOnlineStatus = () => navigator.onLine;

const useOnline = () => useSyncExternalStore(subscribe, getOnlineStatus);

export default useOnline;
