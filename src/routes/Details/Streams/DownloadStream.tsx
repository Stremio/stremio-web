// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import type { DownloadActions } from 'stremio/common/useDownloads';
import useRowMenu from 'stremio/common/useRowMenu';
import Button from 'stremio/components/Button';
import ConfirmButton from 'stremio/components/ConfirmButton';
import DownloadState from 'stremio/components/DownloadState';
import Popup from 'stremio/components/Popup';
import ProgressBar from 'stremio/components/ProgressBar';
import { decodeName, formatSize } from 'stremio/routes/Downloads/format';
import streamStyles from './Stream.less';
import styles from './DownloadStream.less';

type Props = {
    item: DownloadsItem,
    actions: DownloadActions,
};

type LabelProps = React.ComponentProps<typeof Button> & {
    ref: React.Ref<HTMLDivElement>,
};

const DownloadStream = ({ item, actions }: Props) => {
    const { t } = useTranslation();
    const { open, closeMenu, labelProps, menuProps } = useRowMenu();
    const failed = item.status === 'Error';
    const name = item.fileName !== null ? decodeName(item.fileName) : item.video?.title ?? item.id;
    const player = item.deepLinks?.player;

    const onToggle = useCallback(() => actions.toggle(item), [actions, item]);

    const onRemove = useCallback(() => {
        closeMenu();
        actions.remove(item.id);
    }, [closeMenu, actions, item.id]);

    const renderLabel = useCallback(({ className, children, ref, ...props }: LabelProps) => (
        <Button
            {...props}
            ref={ref}
            className={classNames(className, streamStyles['stream'], streamStyles['card'])}
            href={player}
            tabIndex={player ? 0 : -1}
            data-gamepad-skip={player ? undefined : true}
        >
            <div className={streamStyles['info']}>
                <div className={classNames(streamStyles['description'], styles['file-name'])}>{name}</div>
                <div className={classNames(streamStyles['description'], { [styles['error']]: failed })}>
                    {failed ? item.error ?? t('ERROR') : formatSize(item.total)}
                </div>
                {player && item.playbackProgress > 0 ? <ProgressBar className={streamStyles['progress']} value={item.playbackProgress} /> : null}
            </div>
            {
                item.status === 'Finished' ?
                    <div className={classNames(streamStyles['play'], styles['finished'])} aria-hidden={'true'}>
                        <Icon className={streamStyles['icon']} name={'play'} />
                    </div>
                    :
                    <DownloadState status={item.status} progress={item.progress} onClick={onToggle} />
            }
            {children}
        </Button>
    ), [player, name, failed, item, onToggle, t]);

    const renderMenu = useCallback(() => (
        <div className={streamStyles['menu']} {...menuProps}>
            <div className={streamStyles['menu-title']}>{name}</div>
            {
                player ?
                    <Button className={streamStyles['menu-option']} href={player} onClick={closeMenu}>
                        <Icon className={streamStyles['menu-icon']} name={'play'} />
                        <div className={streamStyles['menu-label']}>{t('CTX_PLAY')}</div>
                    </Button>
                    :
                    null
            }
            <ConfirmButton
                className={streamStyles['menu-option']}
                confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                question={t('DOWNLOADS_REMOVE_TITLE', { name })}
                onConfirm={onRemove}
            >
                <Icon className={streamStyles['menu-icon']} name={'bin'} />
                <div className={streamStyles['menu-label']}>{t('DOWNLOADS_REMOVE')}</div>
            </ConfirmButton>
        </div>
    ), [menuProps, name, player, closeMenu, onRemove, t]);

    return (
        <Popup
            {...labelProps}
            open={open}
            portal={true}
            onCloseRequest={closeMenu}
            renderLabel={renderLabel}
            renderMenu={renderMenu}
        />
    );
};

export default DownloadStream;
