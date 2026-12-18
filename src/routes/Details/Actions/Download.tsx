// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import ConfirmButton from 'stremio/components/ConfirmButton';
import { getEpisodeCode } from 'stremio/routes/Downloads/format';
import styles from './Actions.less';

type Props = {
    item: DownloadsItem,
    titleName: string,
    onRemove: (id: string) => void,
};

const Download = ({ item, titleName, onRemove }: Props) => {
    const { t } = useTranslation();
    const name = item.video ? `${titleName} · ${getEpisodeCode(item.video)}` : titleName;
    const question = t('DOWNLOADS_REMOVE_TITLE', { name });

    return (
        <div className={styles['remove']}>
            <ConfirmButton
                key={item.id}
                className={classNames(styles['button'], styles['circle'])}
                aria-label={question}
                confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                question={question}
                onConfirm={() => onRemove(item.id)}
            >
                <Icon className={styles['icon']} name={'bin'} />
            </ConfirmButton>
        </div>
    );
};

export default Download;
