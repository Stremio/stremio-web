// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';
import classNames from 'classnames';
import styles from './styles.less';

type Props = {
    onClick: () => void,
    className?: string,
    skipIntroOutroType: string,
};


const IntroOutroPopup = ({ className, onClick, skipIntroOutroType }: Props) => {
    const { t } = useTranslation();

    return (
        <Button
            className={classNames(styles['intro-outro-popup'], className)}
            onClick={onClick}
        >
            <div className={styles['label']}>{ skipIntroOutroType === 'intro' ? t('SKIP_INTRO') : t('SKIP_OUTRO') }</div>
        </Button>
    );
};

export default IntroOutroPopup;