// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import DownloadState from 'stremio/components/DownloadState';
import { TOGGLE_LABELS } from 'stremio/common/useDownloads';
import optionStyles from './Option/styles.less';
import styles from './DownloadOption.less';

type Props = {
    item: DownloadsItem | null,
    disabled: boolean,
    onDownload: () => void,
    onToggle: (item: DownloadsItem) => void,
};

const DownloadOption = ({ item, disabled, onDownload, onToggle }: Props) => {
    const { t } = useTranslation();

    const onClick = useCallback(() => {
        if (item === null) {
            onDownload();
        } else if (item.status !== 'Finished') {
            onToggle(item);
        }
    }, [item, onDownload, onToggle]);

    const label = item === null ?
        t('CTX_DOWNLOAD_VIDEO')
        :
        item.status === 'Finished' ?
            t('CTX_AVAILABLE_OFFLINE')
            :
            t(TOGGLE_LABELS[item.status]);

    return (
        <Button className={classNames(optionStyles['option-container'], { 'disabled': disabled })} disabled={disabled} onClick={onClick}>
            {
                item === null || item.status === 'Finished' ?
                    <Icon className={classNames(optionStyles['icon'], { [styles['available']]: item !== null })} name={item === null ? 'download' : 'checkmark'} />
                    :
                    <DownloadState className={styles['state']} status={item.status} progress={item.progress} />
            }
            <div className={optionStyles['label']}>{label}</div>
        </Button>
    );
};

export default DownloadOption;
