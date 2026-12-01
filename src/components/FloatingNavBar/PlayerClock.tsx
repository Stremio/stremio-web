// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useEpgNow } from 'stremio/common/EPG/useEpgNow';
import styles from './PlayerNavBar.less';

const PlayerClock = () => {
    const { i18n } = useTranslation();
    const now = useEpgNow(true, 1000);
    const formatter = useMemo(() => new Intl.DateTimeFormat(i18n.language, { hour: 'numeric', minute: '2-digit' }), [i18n.language]);

    return (
        <time className={styles['player-clock']}>
            {formatter.format(now)}
        </time>
    );
};

export default PlayerClock;
