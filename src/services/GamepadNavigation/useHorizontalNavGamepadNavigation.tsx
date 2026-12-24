// Copyright (C) 2017-2026 Smart code 203358507

import { useEffect, useRef } from 'react';
import { useRouteActive } from 'stremio/common/useRouteFocused';
import { useGamepad } from '../GamepadContext';
import useFullscreen from 'stremio/common/Fullscreen';

const useHorizontalNavGamepadNavigation = (gamepadHandlerId: string, onGoBack?: () => void) => {
    const routeActive = useRouteActive();
    const gamepad = useGamepad();
    const [,,,toggleFullscreen] = useFullscreen();
    const onGoBackRef = useRef(onGoBack);
    onGoBackRef.current = onGoBack;

    useEffect(() => {
        if (!routeActive) {
            return;
        }

        const goBack = () => onGoBackRef.current?.();
        gamepad?.on('buttonB', gamepadHandlerId, goBack);
        return () => {
            gamepad?.off('buttonB', gamepadHandlerId, goBack);
        };
    }, [routeActive, gamepad, gamepadHandlerId]);

    useEffect(() => {
        if (!routeActive) {
            return;
        }

        const onFullscreen = toggleFullscreen as () => void;
        gamepad?.on('buttonY', gamepadHandlerId, onFullscreen);
        return () => {
            gamepad?.off('buttonY', gamepadHandlerId, onFullscreen);
        };
    }, [routeActive, gamepad, gamepadHandlerId, toggleFullscreen]);
};

export default useHorizontalNavGamepadNavigation;
