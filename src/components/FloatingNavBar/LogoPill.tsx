// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo } from 'react';
import classnames from 'classnames';
import { useTranslation } from 'react-i18next';
import { default as Icon } from '@stremio/stremio-icons/react';
import useDetailsBack from 'stremio/common/useDetailsBack';
import Button from 'stremio/components/Button';
import styles from './FloatingNavBar.less';

const SYMBOL_SRC = require('/assets/images/stremio_symbol.png');

type Props = {
    backButton?: boolean;
};

const LogoPill = memo(({ backButton }: Props) => {
    const { t } = useTranslation();
    const { onBack } = useDetailsBack(Boolean(backButton));

    if (backButton) {
        return (
            <Button className={classnames(styles['round'], styles['brand'])} aria-label={t('BACK')} tabIndex={-1} onClick={onBack}>
                <Icon className={styles['icon']} name={'chevron-back'} />
            </Button>
        );
    }

    return (
        <Button className={styles['brand']} href={'#/'} aria-label={'Stremio'} tabIndex={-1}>
            <img className={styles['symbol']} src={SYMBOL_SRC} alt={' '} />
        </Button>
    );
});

LogoPill.displayName = 'LogoPill';

export default LogoPill;
