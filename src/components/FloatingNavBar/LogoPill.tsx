// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback } from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import { default as Icon } from '@stremio/stremio-icons/react';
import { useNavigate } from 'react-router';
import Button from 'stremio/components/Button';
import styles from './FloatingNavBar.less';

const LOGO_SRC = require('/assets/images/logo.png');
const SYMBOL_SRC = require('/assets/images/stremio_symbol.png');

type Props = {
    backButton?: boolean;
};

const LogoPill = memo(({ backButton }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const onBack = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    if (backButton) {
        return (
            <Button className={classnames(styles['round'], styles['brand'])} aria-label={t('BACK')} tabIndex={-1} onClick={onBack}>
                <Icon className={styles['icon']} name={'chevron-back'} />
            </Button>
        );
    }

    return (
        <div className={styles['brand']}>
            <img className={styles['wordmark']} src={LOGO_SRC} alt={' '} />
            <img className={styles['symbol']} src={SYMBOL_SRC} alt={' '} />
        </div>
    );
});

LogoPill.displayName = 'LogoPill';

export default LogoPill;
