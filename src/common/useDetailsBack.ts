// Copyright (C) 2017-2026 Smart code 203358507

import { useLocation } from 'react-router';
import { useGoBack, useNavigateWithOrigin } from 'stremio-router';
import useMediaQuery from './useMediaQuery';
import screenSizes from './screen-sizes.less';

const useDetailsBack = (enabled = true) => {
    const location = useLocation();
    const { getStoredOrigin } = useNavigateWithOrigin();
    const isMobile = useMediaQuery(`(max-width: ${screenSizes.xxsmall})`);
    const fromVideos = Boolean((location.state as { fromVideos?: unknown } | null)?.fromVideos);
    const originPath = enabled ? getStoredOrigin() : undefined;
    const stepOriginPath = fromVideos ? undefined : originPath;
    const onBack = useGoBack(isMobile ? stepOriginPath : originPath);

    return {
        originPath: stepOriginPath,
        onBack,
    };
};

export default useDetailsBack;
