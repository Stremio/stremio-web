// Copyright (C) 2017-2026 Smart code 203358507

import { useLayoutEffect } from 'react';
import { useFullscreen } from 'stremio/common/Fullscreen';
import getPlayerLandscapeOrientation from 'stremio/common/playerLandscapeOrientation';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import { usePlatform } from 'stremio/common/Platform';

const usePlayerLandscapeLock = (enabled: boolean) => {
    const routeActive = useRouteActive();
    const [, requestFullscreen, exitFullscreen] = useFullscreen();
    const orientation = getPlayerLandscapeOrientation(usePlatform());
    const landscapeLockEnabled = enabled === true && orientation !== null;

    useLayoutEffect(() => {
        if (!routeActive || !landscapeLockEnabled || !orientation?.lock) {
            return;
        }

        const lock = orientation.lock.bind(orientation);
        const standalone = window.matchMedia('(display-mode: standalone)');
        let mode: 'fullscreen' | 'standalone' | null = null;
        let release: (() => void) | undefined;
        let ownsFullscreen = false;
        let disposed = false;

        const releaseFullscreen = () => {
            if (ownsFullscreen && document.fullscreenElement === document.documentElement) {
                ownsFullscreen = false;
                exitFullscreen();
            }
        };

        const syncOrientation = () => {
            const nextMode = document.fullscreenElement === document.documentElement
                ? 'fullscreen'
                : standalone.matches ? 'standalone' : null;

            if (nextMode === mode) {
                return;
            }

            if (mode === 'fullscreen') {
                ownsFullscreen = false;
            }

            mode = nextMode;
            release?.();
            release = undefined;

            if (!nextMode) {
                return;
            }

            let requested = true;
            release = () => {
                if (!requested) {
                    return;
                }

                // Chrome can rotate the screen while the lock promise is still pending.
                try {
                    orientation.unlock();
                } catch {
                    // The document may have lost access to orientation control.
                }
            };

            const apply = async () => {
                try {
                    await lock('landscape');
                } catch {
                    requested = false;
                }
            };

            void apply();
        };

        document.addEventListener('fullscreenchange', syncOrientation);
        standalone.addEventListener('change', syncOrientation);
        syncOrientation();

        if (document.fullscreenEnabled && !document.fullscreenElement && navigator.userActivation?.isActive) {
            const enterFullscreen = async () => {
                await requestFullscreen();
                ownsFullscreen = document.fullscreenElement === document.documentElement;
                if (disposed) {
                    releaseFullscreen();
                }
            };

            void enterFullscreen();
        }

        return () => {
            disposed = true;
            document.removeEventListener('fullscreenchange', syncOrientation);
            standalone.removeEventListener('change', syncOrientation);
            release?.();
            releaseFullscreen();
        };
    }, [exitFullscreen, landscapeLockEnabled, orientation, requestFullscreen, routeActive]);

    return landscapeLockEnabled;
};

export default usePlayerLandscapeLock;
