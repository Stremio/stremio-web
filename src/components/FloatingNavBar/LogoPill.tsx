// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback } from 'react';
import classnames from 'classnames';
import { default as Icon } from '@stremio/stremio-icons/react';
import { useNavigate } from 'react-router';
import styles from './FloatingNavBar.less';

const LOGO_SRC = require('/assets/images/stremio_symbol.png');

type Props = {
    backButton?: boolean;
};

const LogoPill = memo(({ backButton }: Props) => {
    const navigate = useNavigate();

    const onBack = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    return (
        <div className={classnames(styles['logo-pill'], { [styles['logo-pill-back']]: backButton, [styles['logo-pill-symbol']]: !backButton })} onClick={backButton ? onBack : undefined} style={backButton ? { cursor: 'pointer' } : undefined}>
            {backButton ? (
                <Icon className={styles['logo-back-icon']} name={'chevron-back'} />
            ) : (
                <img className={styles['logo-image']} src={LOGO_SRC} alt={' '} />
            )}
        </div>
    );
});

LogoPill.displayName = 'LogoPill';

export default LogoPill;
