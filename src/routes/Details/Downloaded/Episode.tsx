// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import useRowMenu from 'stremio/common/useRowMenu';
import { formatDate } from 'stremio/common/format';
import Button from 'stremio/components/Button';
import ConfirmButton from 'stremio/components/ConfirmButton';
import Image from 'stremio/components/Image';
import Popup from 'stremio/components/Popup';
import ProgressBar from 'stremio/components/ProgressBar';
import WatchedBadge from 'stremio/components/WatchedBadge';
import DownloadState from 'stremio/components/DownloadState';
import videoStyles from 'stremio/components/Video/Video.less';
import { formatSize } from 'stremio/routes/Downloads/format';
import styles from './Episode.less';

type Props = {
    item: DownloadsItem,
    onToggle: (item: DownloadsItem) => void,
    onRemove: (item: DownloadsItem) => void,
};

type LabelProps = React.ComponentProps<typeof Button> & {
    ref: React.Ref<HTMLDivElement>,
};

const renderThumbnailFallback = () => (
    <div className={videoStyles['thumbnail-empty']}>
        <Icon className={videoStyles['thumbnail-empty-icon']} name={'tv'} />
    </div>
);

const Episode = ({ item, onToggle, onRemove }: Props) => {
    const { t, i18n } = useTranslation();
    const { open, closeMenu, labelProps, menuProps } = useRowMenu();
    const rowRef = useRef<HTMLDivElement>(null);
    const { video, status, watched, playbackProgress, deepLinks } = item;
    const player = deepLinks?.player ?? null;
    const title = video !== null ? `${typeof video.episode === 'number' ? `${video.episode}. ` : ''}${video.title || video.id}` : item.fileName ?? item.id;

    const onWatchClick = useCallback((event: React.MouseEvent) => {
        event.preventDefault();
        event.stopPropagation();
        closeMenu();
        if (player !== null) {
            window.location.href = player;
        }
    }, [closeMenu, player]);

    const onRemoveConfirm = useCallback(() => {
        flushSync(closeMenu);
        const row = rowRef.current;
        const sibling = row?.nextElementSibling ?? row?.previousElementSibling;
        sibling?.querySelector<HTMLElement>('[tabindex]')?.focus();
        onRemove(item);
    }, [closeMenu, onRemove, item]);

    const onStateClick = useCallback(() => onToggle(item), [onToggle, item]);

    const renderLabel = useCallback(({ className, children, ref, ...props }: LabelProps) => (
        <Button
            {...props}
            ref={ref}
            className={classNames(className, videoStyles['video'], styles['episode'], { [videoStyles['watched']]: watched, [styles['pending']]: status !== 'Finished' })}
            href={player ?? undefined}
            title={title}
        >
            <div className={videoStyles['thumbnail']}>
                <Image
                    className={videoStyles['image']}
                    src={video?.thumbnail ?? undefined}
                    alt={''}
                    renderFallback={renderThumbnailFallback}
                />
                {watched ? <WatchedBadge className={videoStyles['watched-badge']} /> : null}
                {playbackProgress > 0 ? <ProgressBar className={videoStyles['progress']} value={playbackProgress} /> : null}
            </div>
            <div className={videoStyles['info']}>
                <div className={videoStyles['title']}>{title}</div>
                <div className={videoStyles['meta']}>
                    {
                        status === 'Error' ?
                            <span className={videoStyles['error']}>{item.error ?? t('ERROR')}</span>
                            :
                            <>
                                {video?.released ? <span>{formatDate(video.released, i18n.language)}</span> : null}
                                <span>{formatSize(item.total)}</span>
                            </>
                    }
                </div>
            </div>
            {status !== 'Finished' ? <DownloadState className={styles['state']} status={status} progress={item.progress} onClick={onStateClick} /> : null}
            {children}
        </Button>
    ), [watched, status, player, title, video, playbackProgress, item, onStateClick, t, i18n.language]);

    const renderMenu = useCallback(() => (
        <div className={videoStyles['menu']} {...menuProps}>
            {
                player !== null ?
                    <Button className={videoStyles['option']} title={t('CTX_WATCH')} onClick={onWatchClick}>
                        <div className={videoStyles['option-label']}>{t('CTX_WATCH')}</div>
                    </Button>
                    :
                    null
            }
            <ConfirmButton
                className={videoStyles['option']}
                title={t('DOWNLOADS_REMOVE')}
                confirm={t('DOWNLOADS_REMOVE_CONFIRM')}
                question={t('DOWNLOADS_REMOVE_TITLE', { name: title })}
                onConfirm={onRemoveConfirm}
            >
                <div className={videoStyles['option-label']}>{t('DOWNLOADS_REMOVE')}</div>
            </ConfirmButton>
        </div>
    ), [menuProps, player, onWatchClick, title, onRemoveConfirm, t]);

    return (
        <div ref={rowRef} className={videoStyles['row']}>
            <Popup
                {...labelProps}
                open={open}
                menuClassName={videoStyles['menu-container']}
                renderLabel={renderLabel}
                renderMenu={renderMenu}
                onCloseRequest={closeMenu}
            />
        </div>
    );
};

export default memo(Episode);
