// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/common';
import classNames from 'classnames';
import styles from './styles.less';

type Props = {
    onClick: () => void,
    className?: string,
    skipIntroOutroType?: string,
    video: Video,
    player: Player,
};


const IntroOutroPopup = (props: Props) => {
    const { t } = useTranslation();

    return (
        <Button
            className={classNames(styles['intro-outro-popup'], props.className)}
            onClick={props.onClick}
        >
            <div className={styles['label']}>{ props.skipIntroOutroType === 'intro' ? t('SKIP_INTRO') : t('SKIP_OUTRO') }</div>
        </Button>
    );
};

export default IntroOutroPopup;