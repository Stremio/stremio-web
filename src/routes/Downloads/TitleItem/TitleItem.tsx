// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { toPath } from 'stremio-router';
import classNames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import MetaItem from 'stremio/components/MetaItem';
import DownloadState from 'stremio/components/DownloadState';
import useMediaQuery from 'stremio/common/useMediaQuery';
import useOnline from 'stremio/common/useOnline';
import screenSizes from 'stremio/common/screen-sizes.less';
import { formatSize, getResumeItem, getTransferState, hasEpisodes } from '../format';
import styles from './TitleItem.less';

type Props = {
    id: string,
    title: DownloadedTitle,
    own: boolean,
    selecting: boolean,
    selected: boolean,
    onToggle: (item: DownloadsItem) => void,
    onToggleSelected: (id: string) => void,
    onRemove: (title: DownloadedTitle) => void,
};

const TitleItem = ({ id, title, own, selecting, selected, onToggle, onToggleSelected, onRemove }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const online = useOnline();
    const { meta, items, images, size } = title;
    const state = useMemo(() => getTransferState(items), [items]);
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

    const onClick = useCallback((event: React.MouseEvent) => {
        if (selecting) {
            event.preventDefault();
            onToggleSelected(id);
        }
    }, [selecting, onToggleSelected, id]);

    const onStateClick = useCallback(() => {
        items.filter((item) => item.status === state?.status).forEach(onToggle);
    }, [items, state, onToggle]);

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
        <MetaItem
            className={classNames(styles['title-item'], { [styles['pending']]: pending, [styles['selected']]: selected })}
            type={meta.type}
            name={meta.name}
            caption={caption}
            poster={{ src: images.poster, shape: 'poster', overlay }}
            progress={selecting ? 0 : resume?.playbackProgress ?? 0}
            watched={!selecting && watched}
            deepLinks={(own || online) && !selecting ? title.deepLinks : undefined}
            role={selecting ? 'button' : undefined}
            aria-pressed={selecting ? selected : undefined}
            options={selecting ? [] : options}
            actionMenu={true}
            optionOnSelect={optionOnSelect}
            onPlayClick={!selecting && resume !== null ? onPlayClick : undefined}
            onClick={onClick}
        />
    );
};

export default TitleItem;
