// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { Button, Image } from 'stremio/components';
import styles from './Placeholder.less';

type Variant = 'login' | 'server';

type Props = {
    variant: Variant,
    onRetry?: () => void,
};

const Placeholder = ({ variant, onRetry }: Props) => {
    const { t } = useTranslation();

    return (
        <div className={styles['placeholder']}>
            <Image className={styles['image']} src={require('/assets/images/empty.png')} alt={' '} />
            <div className={styles['text']}>
                <div className={styles['title']}>
                    {variant === 'login' ? t('DOWNLOADER_NOT_LOGGED_IN') : t('SETTINGS_SERVER_UNAVAILABLE')}
                </div>
                {variant === 'login' ? <div className={styles['body']}>{t('NOT_LOGGED_IN_DOWNLOADS')}</div> : null}
            </div>
            {
                variant === 'login' ?
                    <Button className={classNames(styles['button'], styles['primary'])} href={'#/intro?form=login'}>
                        {t('LOG_IN')}
                    </Button>
                    :
                    <Button className={styles['button']} onClick={onRetry}>
                        {t('TRY_AGAIN')}
                    </Button>
            }
        </div>
    );
};

export type { Variant };

export default Placeholder;
