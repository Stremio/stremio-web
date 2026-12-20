// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import Image from 'stremio/components/Image';
import Popup from 'stremio/components/Popup';
import ProgressBar from 'stremio/components/ProgressBar';
import useToast from 'stremio/common/Toast/useToast';
import ensureVideoDownloadUrl from 'stremio/common/ensureVideoDownloadUrl';
import useRowMenu from 'stremio/common/useRowMenu';
import { useCore } from 'stremio/core';
import useStreamPlay from './useStreamPlay';
import EmbedPlayer from './EmbedPlayer';
import styles from './Stream.less';

type Props = {
    className?: string,
    stream: Stream,
    playerType: Settings['playerType'],
    streamingServer: StreamingServer,
    addonName: string,
    videoId?: string | null,
    videoReleased?: string | null,
    canMarkWatched?: boolean,
    card?: boolean,
    onPlay?: (stream: Stream) => void,
    season?: number,
    downloaded?: boolean,
    onDownload?: (stream: Stream, season: boolean) => void,
};

type LabelProps = React.ComponentProps<typeof Button> & {
    ref: React.Ref<HTMLDivElement>,
};

type CopyKind = 'streaming' | 'magnet' | 'download';

const COPY_MESSAGES: Record<CopyKind, { success: string, error: string }> = {
    streaming: { success: 'PLAYER_COPY_STREAM_SUCCESS', error: 'PLAYER_COPY_STREAM_ERROR' },
    magnet: { success: 'PLAYER_COPY_MAGNET_LINK_SUCCESS', error: 'PLAYER_COPY_MAGNET_LINK_ERROR' },
    download: { success: 'PLAYER_COPY_DOWNLOAD_LINK_SUCCESS', error: 'PLAYER_COPY_DOWNLOAD_LINK_ERROR' },
};

const renderThumbnailFallback = () => <Icon className={styles['thumbnail-fallback']} name={'ic_broken_link'} />;

const Stream = ({ className, stream, playerType, streamingServer, addonName, videoId, videoReleased, canMarkWatched, card, onPlay, season, downloaded, onDownload }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const toast = useToast();
    const { open, closeMenu, labelProps, menuProps } = useRowMenu();
    const [seasonPending, setSeasonPending] = useState(false);
    const { href, target, download, external, play } = useStreamPlay(stream, playerType, { videoId, videoReleased, canMarkWatched, onPlay });
    const externalPlayer = stream.deepLinks?.externalPlayer;
    const embedUrl = stream.behaviorHints?.embed !== false && typeof stream.externalUrl === 'string' && /^https?:\/\//.test(stream.externalUrl) ? stream.externalUrl : null;
    const [embedOpen, setEmbedOpen] = useState(false);
    const closeEmbed = useCallback(() => setEmbedOpen(false), []);
    const playStream = useCallback(() => {
        play();
        if (embedUrl !== null) {
            setEmbedOpen(true);
        }
    }, [play, embedUrl]);
    const name = stream.name || addonName;
    const lastUsed = stream.lastUsed === true;
    const progress = typeof stream.progress === 'number' && stream.progress > 0 ? stream.progress : null;
    const thumbnail = typeof stream.thumbnail === 'string' && stream.thumbnail.length > 0 ? stream.thumbnail : null;
    const downloadLink = useMemo(() => {
        return ensureVideoDownloadUrl(externalPlayer?.download, [
            streamingServer.baseUrl,
            streamingServer.remoteUrl,
            streamingServer.selected?.transportUrl,
        ]);
    }, [externalPlayer?.download, streamingServer.baseUrl, streamingServer.remoteUrl, streamingServer.selected?.transportUrl]);

    const onClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        if (!(event.nativeEvent as Event & { togglePopupPrevented?: boolean }).togglePopupPrevented) {
            playStream();
        }
    }, [playStream]);

    const onMenuPlay = useCallback(() => {
        closeMenu();
        playStream();
    }, [closeMenu, playStream]);

    const onCopy = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        event.preventDefault();
        closeMenu();
        const kind = event.currentTarget.dataset.link as CopyKind;
        const link = kind === 'download' ? downloadLink : externalPlayer?.[kind];
        if (!link) {
            return;
        }

        navigator.clipboard.writeText(link)
            .then(() => {
                toast.show({ type: 'success', title: t(COPY_MESSAGES[kind].success), timeout: 4000 });
            })
            .catch(() => {
                toast.show({ type: 'error', title: t(COPY_MESSAGES[kind].error), timeout: 4000 });
            });
    }, [externalPlayer, downloadLink, closeMenu, toast, t]);

    const onDownloadClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        event.preventDefault();
        closeMenu();
        onDownload?.(stream, false);
    }, [closeMenu, onDownload, stream]);

    const onDownloadSeasonClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        event.preventDefault();
        closeMenu();
        setSeasonPending(true);
        toast.show({ type: 'info', title: t('CTX_DOWNLOAD_SEASON'), message: t('LOADING'), timeout: 4000 });
        onDownload?.(stream, true);
    }, [closeMenu, onDownload, stream, toast, t]);

    useEffect(() => {
        if (!seasonPending) {
            return;
        }

        const onCoreEvent = (name: string) => {
            if (name === 'DownloadSeasonAdded') {
                setSeasonPending(false);
            }
        };
        const onCoreError = (source: CoreEvent) => {
            if (source.event === 'DownloadSeasonAdded') {
                setSeasonPending(false);
            }
        };

        core.on('event', onCoreEvent);
        core.on('error', onCoreError);
        return () => {
            core.off('event', onCoreEvent);
            core.off('error', onCoreError);
        };
    }, [core, seasonPending]);

    const renderLabel = useCallback(({ className: labelClassName, children, ref, ...props }: LabelProps) => (
        <Button
            {...props}
            ref={ref}
            className={classNames(labelClassName, styles['stream'], { [styles['last-used']]: lastUsed, [styles['card']]: card })}
            title={addonName}
            href={embedUrl === null ? href ?? undefined : undefined}
            target={embedUrl === null ? target : undefined}
            download={download}
            data-last-used={lastUsed ? '' : undefined}
            onClick={onClick}
        >
            <div className={styles['info']}>
                <div className={styles['heading']}>
                    {
                        thumbnail !== null ?
                            <div className={styles['thumbnail-container']} title={name}>
                                <Image
                                    className={styles['thumbnail']}
                                    src={thumbnail}
                                    alt={' '}
                                    renderFallback={renderThumbnailFallback}
                                />
                            </div>
                            :
                            <div className={styles['name']} title={name}>{name}</div>
                    }
                    {
                        lastUsed ?
                            <div className={styles['flag']}>{t('DETAILS_LAST_USED', { defaultValue: 'Last used' })}</div>
                            :
                            null
                    }
                </div>
                {
                    stream.description ?
                        <div className={styles['description']} title={stream.description}>{stream.description}</div>
                        :
                        null
                }
                {
                    progress !== null ?
                        <ProgressBar className={styles['progress']} value={progress} />
                        :
                        null
                }
            </div>
            <div className={styles['play']} aria-hidden={'true'}>
                <Icon className={styles['icon']} name={external && embedUrl === null ? 'open-in-browser' : 'play'} />
            </div>
            {children}
        </Button>
    ), [lastUsed, card, addonName, href, target, download, onClick, thumbnail, name, stream.description, progress, external, embedUrl, t]);

    const renderMenu = useCallback(() => (
        <div className={styles['menu']} {...menuProps}>
            {
                stream.description ?
                    <div className={styles['menu-title']}>{stream.description}</div>
                    :
                    null
            }
            <Button
                className={styles['menu-option']}
                title={t('CTX_PLAY')}
                href={embedUrl === null ? href ?? undefined : undefined}
                target={embedUrl === null ? target : undefined}
                download={download}
                onClick={onMenuPlay}
            >
                <Icon className={styles['menu-icon']} name={'play'} />
                <div className={styles['menu-label']}>{t('CTX_PLAY')}</div>
            </Button>
            {
                externalPlayer?.streaming ?
                    <Button className={styles['menu-option']} title={t('CTX_COPY_STREAM_LINK')} data-link={'streaming'} onClick={onCopy}>
                        <Icon className={styles['menu-icon']} name={'link'} />
                        <div className={styles['menu-label']}>{t('CTX_COPY_STREAM_LINK')}</div>
                    </Button>
                    :
                    null
            }
            {
                externalPlayer?.magnet ?
                    <Button className={styles['menu-option']} title={t('CTX_COPY_MAGNET_LINK')} data-link={'magnet'} onClick={onCopy}>
                        <Icon className={styles['menu-icon']} name={'magnet-link'} />
                        <div className={styles['menu-label']}>{t('CTX_COPY_MAGNET_LINK')}</div>
                    </Button>
                    :
                    null
            }
            {
                !card && typeof onDownload === 'function' && downloadLink && !downloaded ?
                    <Button className={styles['menu-option']} title={t('CTX_DOWNLOAD_VIDEO')} onClick={onDownloadClick}>
                        <Icon className={styles['menu-icon']} name={'download'} />
                        <div className={styles['menu-label']}>{t('CTX_DOWNLOAD_VIDEO')}</div>
                    </Button>
                    :
                    null
            }
            {
                !card && typeof onDownload === 'function' && downloadLink && stream.behaviorHints?.bingeGroup && typeof season === 'number' && !seasonPending ?
                    <Button className={styles['menu-option']} title={t('CTX_DOWNLOAD_SEASON')} onClick={onDownloadSeasonClick}>
                        <Icon className={styles['menu-icon']} name={'download'} />
                        <div className={styles['menu-label']}>{t('CTX_DOWNLOAD_SEASON')}</div>
                    </Button>
                    :
                    null
            }
            {
                downloadLink ?
                    <Button className={styles['menu-option']} title={t('CTX_COPY_VIDEO_DOWNLOAD_LINK')} data-link={'download'} onClick={onCopy}>
                        <Icon className={styles['menu-icon']} name={'link'} />
                        <div className={styles['menu-label']}>{t('CTX_COPY_VIDEO_DOWNLOAD_LINK')}</div>
                    </Button>
                    :
                    null
            }
        </div>
    ), [menuProps, stream.description, embedUrl, href, target, download, onMenuPlay, externalPlayer, onCopy, stream.behaviorHints, card, season, seasonPending, downloaded, onDownload, downloadLink, onDownloadClick, onDownloadSeasonClick, t]);

    return (
        <>
            <Popup
                {...labelProps}
                className={className}
                open={open}
                portal={true}
                onCloseRequest={closeMenu}
                renderLabel={renderLabel}
                renderMenu={renderMenu}
            />
            {
                embedOpen && embedUrl !== null ?
                    <EmbedPlayer url={embedUrl} onClose={closeEmbed} />
                    :
                    null
            }
        </>
    );
};

export default memo(Stream);
