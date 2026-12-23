// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { usePlatform } from 'stremio/common';
import type useDownloads from 'stremio/common/useDownloads';
import { TOGGLE_LABELS } from 'stremio/common/useDownloads';
import useOnline from 'stremio/common/useOnline';
import Button from 'stremio/components/Button';
import DownloadState from 'stremio/components/DownloadState';
import { isLocalDownload } from './getPlaybackInfoText';
import moreStyles from './More.less';
import styles from './DownloadOption.less';

type Props = {
    selected: NonNullable<Player['selected']>,
    downloads: ReturnType<typeof useDownloads>,
    downloadUrl?: string | null,
};

const DownloadOption = ({ selected, downloads, downloadUrl }: Props) => {
    const { t } = useTranslation();
    const { openExternal } = usePlatform();
    const online = useOnline();
    const { stream, streamRequest, metaRequest } = selected;
    const item = streamRequest && downloads.itemsByVideoId.get(streamRequest.path.id);
    const canAdd = downloads.canAdd && streamRequest && metaRequest;

    if (!item && (!downloadUrl || isLocalDownload(stream) || (!online && canAdd))) return null;

    if (item?.status === 'Finished') {
        return (
            <div className={moreStyles['action']}>
                <Icon className={styles['available']} name={'checkmark'} />
                <span>{t('CTX_AVAILABLE_OFFLINE')}</span>
            </div>
        );
    }

    const onClick = () => {
        if (item) downloads.toggle(item);
        else if (canAdd) downloads.add(stream, streamRequest, metaRequest);
        else if (downloadUrl) openExternal(downloadUrl);
    };

    return (
        <Button className={moreStyles['action']} role={'button'} onClick={onClick}>
            {item ? <DownloadState className={styles['state']} status={item.status} progress={item.progress} /> : <Icon name={'download'} />}
            <span>{t(item ? TOGGLE_LABELS[item.status] : 'CTX_DOWNLOAD_VIDEO')}</span>
            {item && item.status !== 'Error' && <small className={styles['progress']}>{`${Math.round(item.progress)}%`}</small>}
        </Button>
    );
};

export default DownloadOption;
