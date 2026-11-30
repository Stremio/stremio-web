// Copyright (C) 2017-2026 Smart code 203358507

import { usePlatform } from 'stremio/common';
import usePWA from 'stremio/common/usePWA';

const useInstalled = () => {
    const platform = usePlatform();
    const [isIOSPWA, isStandalonePWA] = usePWA();

    return platform.shell.active || isIOSPWA || isStandalonePWA;
};

export default useInstalled;
