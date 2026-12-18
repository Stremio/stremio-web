// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ContextMenu } from 'stremio/components';
import { languages, useToast } from 'stremio/common';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import { formatOffset, getOffset } from '../../subtitleSync';
import type { SubtitleTrack } from '../../useSubtitles.types';
import styles from './SubtitleVariant.less';

type Props = {
    track: SubtitleTrack,
    selected: boolean,
    delay: number | null,
    success: boolean,
    compact?: boolean,
    showReleaseDetails?: boolean,
    onSelect: (track: SubtitleTrack) => void,
};

const hasValidLabel = (label?: string | null): label is string => typeof label === 'string' && label.length > 0 && !label.startsWith('http');
const ASS_BADGE = 'ASS';

const SubtitleVariant = ({ track, selected, delay, success, compact = false, showReleaseDetails = false, onSelect }: Props) => {
    const { t } = useTranslation();
    const toast = useToast();
    const buttonRef = useRef<HTMLElement>(null);
    const triggers = useMemo(() => [buttonRef], []);

    const downloadUrl = track.fallbackUrl || track.url;
    const releaseDetails = showReleaseDetails && !hasValidLabel(track.label) && hasValidLabel(track.releaseLabel);
    const variantLabel = hasValidLabel(track.label) ? track.label :
        showReleaseDetails && hasValidLabel(track.releaseLabel) ? track.releaseLabel : languages.label(track.lang);
    const downloadFileName = hasValidLabel(track.label) ? track.label : `subtitle-${track.lang || 'unknown'}`;
    const canCopyUrl = typeof downloadUrl === 'string' && !downloadUrl.startsWith('blob:');
    const best = track.subGroup === 0;
    const offset = selected ? delay : getOffset(track);
    const hoverTitle = variantLabel;

    const onSelectClick = useCallback(() => {
        onSelect(track);
    }, [onSelect, track]);

    const copyToClipboard = useCallback((value: string, successKey: string, errorKey: string) => {
        navigator.clipboard.writeText(value)
            .then(() => toast.show({ type: 'success', title: t(successKey), timeout: 4000 }))
            .catch(() => toast.show({ type: 'error', title: t(errorKey), timeout: 4000 }));
    }, [toast, t]);

    const onCopyUrlClick = useCallback(() => {
        if (downloadUrl) {
            copyToClipboard(downloadUrl, 'PLAYER_COPY_SUBTITLE_URL_SUCCESS', 'PLAYER_COPY_SUBTITLE_URL_ERROR');
        }
    }, [downloadUrl, copyToClipboard]);

    const onCopyIdClick = useCallback(() => {
        if (track.addonSubtitleId) {
            copyToClipboard(track.addonSubtitleId, 'PLAYER_COPY_SUBTITLE_ID_SUCCESS', 'PLAYER_COPY_SUBTITLE_ID_ERROR');
        }
    }, [track.addonSubtitleId, copyToClipboard]);

    return (
        <Button
            ref={buttonRef}
            title={hoverTitle}
            onClick={onSelectClick}
            className={classNames(styles['variant-option'], { 'selected': selected, [styles['success']]: success && best, [styles['compact']]: compact, [styles['release-details']]: releaseDetails })}
        >
            {
                compact ?
                    <div className={styles['line']}>
                        {releaseDetails ?
                            <div className={styles['info']}>
                                <div className={styles['variant-label']}>{variantLabel}</div>
                                <div className={styles['variant-origin']}>{t(track.origin ?? '')}</div>
                            </div>
                            :
                            <div className={styles['variant-source']}>
                                {t(track.origin ?? '')}
                            </div>
                        }
                        {best && offset ? <div className={styles['variant-offset']}>{formatOffset(offset)}</div> : null}
                        {best ? <div className={styles['best-badge']}>{t('PLAYER_SUBTITLES_AUTO_SYNC_BEST')}</div> : null}
                    </div>
                    :
                    <div className={styles['info']}>
                        <div className={styles['variant-title']}>
                            <div className={styles['variant-label']}>
                                {variantLabel}
                            </div>
                            {best ? <div className={styles['best-badge']}>{t('PLAYER_SUBTITLES_AUTO_SYNC_BEST')}</div> : null}
                            {track.ass ? <div className={styles['ass-badge']}>{ASS_BADGE}</div> : null}
                        </div>
                        <div className={styles['variant-origin']}>
                            {best && offset ? <span className={styles['variant-offset']}>{formatOffset(offset)} · </span> : null}
                            {t(track.origin ?? '')}
                        </div>
                    </div>
            }
            {selected ? <div className={styles['icon']} /> : null}
            {!track.embedded &&
                <ContextMenu on={triggers} autoClose={true} lock={'bottom'}>
                    {downloadUrl ?
                        <Button
                            className={styles['context-menu-option']}
                            title={t('CTX_DOWNLOAD_SUBTITLE')}
                            href={downloadUrl}
                            target={'_blank'}
                            download={downloadFileName}
                        >
                            <Icon className={styles['menu-icon']} name={'download'} />
                            <div className={styles['context-menu-option-label']}>
                                {t('CTX_DOWNLOAD_SUBTITLE')}
                            </div>
                        </Button>
                        :
                        null
                    }
                    {canCopyUrl ?
                        <Button
                            className={styles['context-menu-option']}
                            title={t('CTX_COPY_SUBTITLE_URL')}
                            onClick={onCopyUrlClick}
                        >
                            <Icon className={styles['menu-icon']} name={'link'} />
                            <div className={styles['context-menu-option-label']}>
                                {t('CTX_COPY_SUBTITLE_URL')}
                            </div>
                        </Button>
                        :
                        null
                    }
                    {track.addonSubtitleId ?
                        <Button
                            className={styles['context-menu-option']}
                            title={t('CTX_COPY_SUBTITLE_ID')}
                            onClick={onCopyIdClick}
                        >
                            <Icon className={styles['menu-icon']} name={'share'} />
                            <div className={styles['context-menu-option-label']}>
                                {t('CTX_COPY_SUBTITLE_ID')}
                            </div>
                        </Button>
                        :
                        null
                    }
                </ContextMenu>
            }
        </Button>
    );
};

export default SubtitleVariant;
