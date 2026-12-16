// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import type { DownloadActions } from 'stremio/common/useDownloads';
import ConfirmButton from 'stremio/components/ConfirmButton';
import DownloadState from 'stremio/components/DownloadState';
import { formatSize, getDownloadName, getTransferState } from './format';
import styles from './DownloadControls.less';

type Props = {
    target: DownloadedTitle | DownloadsItem,
    actions: DownloadActions,
};

const DownloadControls = ({ target, actions }: Props) => {
    const { t } = useTranslation();
    const items = 'items' in target ? target.items : [target];
    const state = getTransferState(items);
    const name = 'items' in target ? `${target.meta.name} · ${t('DOWNLOADS_EPISODES', { count: items.length })}` : getDownloadName(target);
    const question = t('DOWNLOADS_REMOVE_TITLE', { name });

    return (
        <div className={styles['controls']}>
            {'items' in target ? <span className={styles['size']}>{formatSize(target.size)}</span> : null}
            {
                state !== null ?
                    <DownloadState
                        status={state.status}
                        progress={state.progress}
                        onClick={() => items.filter((item) => item.status === state.status).forEach(actions.toggle)}
                    />
                    :
                    null
            }
            <ConfirmButton
                key={items.map(({ id }) => id).join(',')}
                className={styles['remove']}
                aria-label={question}
                confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                question={question}
                tooltip={question}
                onConfirm={(event) => {
                    const row = event.currentTarget.closest('[data-download-item]');
                    const sibling = row?.nextElementSibling ?? row?.previousElementSibling;
                    sibling?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
                    items.forEach(({ id }) => actions.remove(id));
                }}
            >
                <Icon className={styles['icon']} name={'bin'} />
            </ConfirmButton>
        </div>
    );
};

export default DownloadControls;
