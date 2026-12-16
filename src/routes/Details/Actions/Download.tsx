// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import type { DownloadActions } from 'stremio/common/useDownloads';
import ConfirmButton from 'stremio/components/ConfirmButton';
import DownloadState from 'stremio/components/DownloadState';
import { getTransferState, hasEpisodes } from 'stremio/routes/Downloads/format';
import styles from './Actions.less';

type Props = {
    title: DownloadedTitle,
    actions: DownloadActions,
};

const Download = ({ title, actions }: Props) => {
    const { t } = useTranslation();
    const { meta, items } = title;
    const episodic = hasEpisodes(title);
    const state = episodic ? getTransferState(items) : null;
    const name = episodic ? `${meta.name} · ${t('DOWNLOADS_EPISODES', { count: items.length })}` : meta.name;
    const question = t('DOWNLOADS_REMOVE_TITLE', { name });

    return (
        <>
            {
                state !== null ?
                    <DownloadState
                        className={classNames(styles['button'], styles['circle'])}
                        status={state.status}
                        progress={state.progress}
                        tooltip={true}
                        onClick={() => items.filter(({ status }) => status === state.status).forEach(actions.toggle)}
                    />
                    :
                    null
            }
            <div className={styles['remove']}>
                <ConfirmButton
                    className={classNames(styles['button'], styles['circle'])}
                    aria-label={question}
                    confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                    question={question}
                    onConfirm={() => items.forEach(({ id }) => actions.remove(id))}
                >
                    <Icon className={styles['icon']} name={'bin'} />
                </ConfirmButton>
            </div>
        </>
    );
};

export default Download;
