// Copyright (C) 2017-2026 Smart code 203358507

import React, { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { languages, useToast } from 'stremio/common';
import Button from 'stremio/components/Button';
import ContextMenu from 'stremio/components/ContextMenu';
import { formatOffset, getOffset } from '../../subtitleSync';
import type { SubtitleTrack } from '../../useSubtitles.types';
import styles from './SubtitleVariant.less';

type Props = {
    track: SubtitleTrack,
    selected: boolean,
    delay: number,
    external: boolean,
    hasPremium: boolean,
    onContextMenuChange: (open: boolean) => void,
    onSelect: (track: SubtitleTrack) => void,
};

const ASS = 'ASS';

const SubtitleVariant = ({ track, selected, delay, external, hasPremium, onContextMenuChange, onSelect }: Props) => {
    const { t } = useTranslation();
    const toast = useToast();
    const ref = useRef<HTMLDivElement>(null);
    const triggers = useMemo(() => [ref], []);
    const url = track.fallbackUrl || track.url;
    const id = track.addonSubtitleId;
    const label = track.label && !track.label.startsWith('http') ? track.label : null;
    const title = label || languages.label(track.lang);
    const offset = selected ? delay : getOffset(track);
    const origin = !hasPremium && track.origin === 'EXCLUSIVE' ? '' : t(track.origin ?? '');
    const details = [hasPremium && external && offset ? formatOffset(offset) : '', origin].filter(Boolean).join(' · ');

    const copy = async (value: string, success: string, error: string) => {
        try {
            await navigator.clipboard.writeText(value);
            toast.show({ type: 'success', title: t(success), timeout: 4000 });
        } catch {
            toast.show({ type: 'error', title: t(error), timeout: 4000 });
        }
    };

    return (
        <React.Fragment>
            <Button ref={ref} role={'button'} className={styles['variant']} title={title}
                aria-pressed={selected} onClick={() => onSelect(track)}>
                <span>
                    <b>{title}</b>
                    {hasPremium && track.subGroup === 0 && <span>{t('PLAYER_SUBTITLES_AUTO_SYNC_BEST')}</span>}
                    {track.ass && <span className={styles['ass']}>{ASS}</span>}
                </span>
                {details && <small>{details}</small>}
            </Button>
            {external && (url || id) &&
                <ContextMenu onOpenChange={onContextMenuChange} on={triggers} autoClose>
                    {url &&
                        <Button className={styles['option']} href={url} target={'_blank'} download={label || `subtitle-${track.lang}`}>
                            <Icon name={'download'} />{t('CTX_DOWNLOAD_SUBTITLE')}
                        </Button>
                    }
                    {url && !url.startsWith('blob:') &&
                        <Button className={styles['option']} role={'button'}
                            onClick={() => copy(url, 'PLAYER_COPY_SUBTITLE_URL_SUCCESS', 'PLAYER_COPY_SUBTITLE_URL_ERROR')}>
                            <Icon name={'link'} />{t('CTX_COPY_SUBTITLE_URL')}
                        </Button>
                    }
                    {id &&
                        <Button className={styles['option']} role={'button'}
                            onClick={() => copy(id, 'PLAYER_COPY_SUBTITLE_ID_SUCCESS', 'PLAYER_COPY_SUBTITLE_ID_ERROR')}>
                            <Icon name={'share'} />{t('CTX_COPY_SUBTITLE_ID')}
                        </Button>
                    }
                </ContextMenu>
            }
        </React.Fragment>
    );
};

export default SubtitleVariant;
