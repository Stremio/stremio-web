// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { toPath } from 'stremio-router';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import MetaItem from 'stremio/components/MetaItem';
import ModalDialog from 'stremio/components/ModalDialog';
import DownloadState from 'stremio/components/DownloadState';
import type { DownloadActions } from 'stremio/common/useDownloads';
import useMediaQuery from 'stremio/common/useMediaQuery';
import screenSizes from 'stremio/common/screen-sizes.less';
import DownloadControls from '../DownloadControls';
import { formatSize, getDownloadName, getResumeItem, getTransferState, hasEpisodes } from '../format';
import styles from './TitleItem.less';

type Props = {
    id: string,
    title: DownloadedTitle,
    ownerName?: string,
    selecting: boolean,
    selected: boolean,
    actions: DownloadActions,
    onToggleSelected: (id: string) => void,
    onRemove: (title: DownloadedTitle) => void,
};

const TitleItem = ({ id, title, ownerName, selecting, selected, actions, onToggleSelected, onRemove }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [trigger, setTrigger] = useState<HTMLElement | null>(null);
    const { meta, items, images, size } = title;
    const state = useMemo(() => getTransferState(items), [items]);
    const own = ownerName === undefined;
    const resume = useMemo(() => own ? getResumeItem(items) : null, [own, items]);
    const pending = !items.some((item) => item.status === 'Finished');
    const watched = own && items.every((item) => item.watched);
    const compact = useMediaQuery(`(max-width: ${screenSizes.minimum})`);

    const caption = useMemo(() => {
        if (hasEpisodes(title)) {
            const episodes = t('DOWNLOADS_EPISODES', { count: items.length });
            return compact ? episodes : `${episodes} · ${formatSize(size)}`;
        }

        return formatSize(size);
    }, [title, items.length, size, compact, t]);

    const options = useMemo(() => {
        return [
            ...(resume !== null ? [{ label: t('LIBRARY_PLAY'), value: 'play' }] : []),
            {
                label: t('DOWNLOADS_REMOVE'),
                value: 'remove',
                confirm: {
                    label: t('DOWNLOADS_REMOVE_CONFIRM'),
                    question: t('DOWNLOADS_REMOVE_TITLE', { name: meta.name }),
                },
            },
        ];
    }, [resume, meta.name, t]);

    const onClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
        if (selecting) {
            event.preventDefault();
            onToggleSelected(id);
        } else if (!own) {
            setTrigger(event.currentTarget);
        }
    }, [selecting, onToggleSelected, id, own]);

    const closeManager = useCallback(() => {
        flushSync(() => setTrigger(null));
        trigger?.focus();
    }, [trigger]);

    const onStateClick = useCallback(() => {
        items.filter((item) => item.status === state?.status).forEach(actions.toggle);
    }, [items, state, actions.toggle]);

    const onPlayClick = useCallback(() => {
        if (resume?.deepLinks) {
            navigate(toPath(resume.deepLinks.player));
        }
    }, [resume, navigate]);

    const optionOnSelect = useCallback(({ value }: { value: string }) => {
        if (value === 'play') {
            onPlayClick();
        } else if (value === 'remove') {
            onRemove(title);
        }
    }, [onPlayClick, onRemove, title]);

    const overlay = selecting ?
        <div className={classNames(styles['check'], { [styles['checked']]: selected })}>
            {selected ? <Icon className={styles['check-icon']} name={'checkmark'} /> : null}
        </div>
        :
        state !== null ?
            <DownloadState className={styles['state']} status={state.status} progress={state.progress} onClick={onStateClick} />
            :
            null;

    return (
        <>
            <MetaItem
                className={classNames(styles['title-item'], { [styles['pending']]: pending, [styles['selected']]: selected })}
                type={meta.type}
                name={meta.name}
                caption={caption}
                poster={{ src: images.poster, shape: 'poster', overlay }}
                progress={selecting ? 0 : resume?.playbackProgress ?? 0}
                watched={!selecting && watched}
                deepLinks={own && !selecting ? title.deepLinks : undefined}
                role={own && !selecting ? undefined : 'button'}
                aria-pressed={selecting ? selected : undefined}
                options={selecting ? [] : options}
                actionMenu={true}
                optionOnSelect={optionOnSelect}
                onPlayClick={!selecting && resume !== null ? onPlayClick : undefined}
                onClick={onClick}
            />
            {
                trigger && !own ?
                    <ModalDialog title={`${ownerName} · ${meta.name}`} autoFocus={true} onCloseRequest={closeManager}>
                        <div className={styles['files']}>
                            {
                                items.map((item) => (
                                    <div key={item.id} className={styles['file']} data-download-item={item.id}>
                                        <div className={styles['info']}>
                                            <div>{getDownloadName(item)}</div>
                                            <div className={styles['size']}>{item.error ?? formatSize(item.total)}</div>
                                        </div>
                                        <DownloadControls target={item} actions={actions} />
                                    </div>
                                ))
                            }
                        </div>
                    </ModalDialog>
                    :
                    null
            }
        </>
    );
};

export default TitleItem;
