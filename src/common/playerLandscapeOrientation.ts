// Copyright (C) 2017-2026 Smart code 203358507

import type { usePlatform } from './Platform';

type PlayerOrientation = ScreenOrientation & {
    lock?: (orientation: 'landscape') => Promise<void>,
};

const getPlayerLandscapeOrientation = (platform: ReturnType<typeof usePlatform>) => {
    if (platform.name !== 'android' || !platform.isMobile || platform.shell.active) {
        return null;
    }

    const orientation: PlayerOrientation | undefined = globalThis.screen?.orientation;
    return orientation && typeof orientation.lock === 'function' ? orientation : null;
};

const canConfigurePlayerLandscapeLock = (platform: ReturnType<typeof usePlatform>, settings: Settings) =>
    typeof settings.playerLandscapeLock === 'boolean' && getPlayerLandscapeOrientation(platform) !== null;

export { canConfigurePlayerLandscapeLock };
export default getPlayerLandscapeOrientation;
