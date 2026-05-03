// Copyright (C) 2017-2025 Smart code 203358507

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button } from 'stremio/components';
import classNames from 'classnames';
import styles from './IntroOutroPopup.less';

type IntroOutro = 'intro' | 'outro';

type Props = {
    onClick: () => void,
    onDismiss: () => void,
    className?: string,
    type: IntroOutro,
};

const IntroOutroPopup = ({ className, onClick, onDismiss, type }: Props) => {
    const { t } = useTranslation();

    const buttonLabel = useMemo(() =>
        type === 'intro' ? t('PLAYER_SKIP_INTRO') : t('PLAYER_SKIP_OUTRO'),
    [type, t]);

    return (
        <div>
            {
                type === 'outro' ?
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
                <Icon className={styles['icon']} name={'skip-forward'} />
                <div className={styles['label']}>
                    {buttonLabel}
                </div>
            </Button>
        </div>
    );
};

export default IntroOutroPopup;
