// Copyright (C) 2017-2025 Smart code 203358507

import React, { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from 'stremio/components';
import classNames from 'classnames';
import styles from './IntroOutroPopup.less';

type Props = {
    onClick: () => void,
    onDismiss: () => void,
    className?: string,
    skipIntroOutroType: string,
};

const IntroOutroPopup = ({ className, onClick, onDismiss, skipIntroOutroType }: Props) => {
    const { t } = useTranslation();

    return (
        <Fragment>
            {
                skipIntroOutroType === 'outro' ?
                    <Button
                        className={classNames(styles['intro-outro-button'], styles['dismiss'], className)}
                        onClick={onDismiss}
                    >
                        <div className={styles['label']}>{ t('PLAYER_NEXT_VIDEO_BUTTON_DISMISS') }</div>
                    </Button>
                    : null
            }
            <Button
                className={classNames(styles['intro-outro-button'], className)}
                onClick={onClick}
            >
                <div className={styles['label']}>{ skipIntroOutroType === 'intro' ? t('PLAYER_SKIP_INTRO') : t('_PLAYER_SKIP_OUTRO') }</div>
            </Button>
        </Fragment>
    );
};

export default IntroOutroPopup;
