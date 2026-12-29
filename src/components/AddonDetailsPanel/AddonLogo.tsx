// Copyright (C) 2017-2026 Smart code 203358507

import React, { useState } from 'react';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import styles from './AddonDetailsPanel.less';

const AddonLogo = ({ logo, className }: { logo?: string, className?: string }) => {
    const [failedLogo, setFailedLogo] = useState<string>();
    const hasLogo = typeof logo === 'string' && logo.length > 0 && logo !== failedLogo;

    return (
        <div className={classNames(styles['tile'], className, { [styles['has-logo']]: hasLogo })}>
            {hasLogo ?
                <img src={logo} alt={''} loading={'lazy'} onError={() => setFailedLogo(logo)} />
                :
                <Icon className={styles['fallback']} name={'addons'} />
            }
        </div>
    );
};

export default AddonLogo;
