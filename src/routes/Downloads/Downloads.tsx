// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { withCoreSuspender, useProfile, useStreamingServer, useToast } from 'stremio/common';
import useDownloads from 'stremio/common/useDownloads';
import { Button, MainNavBars } from 'stremio/components';
import TitleItem from './TitleItem';
import FileItem from './FileItem';
import SelectionBar from './SelectionBar';
import Placeholder from './Placeholder';
import type { Variant as PlaceholderVariant } from './Placeholder';
import Showcase from './Showcase';
import type { Variant as ShowcaseVariant } from './Showcase';
import { formatSize, hasEpisodes } from './format';
import styles from './Downloads.less';

type Title = DownloadsTitle & { meta: MetaItemPreview };

type Variant = PlaceholderVariant | ShowcaseVariant;

const isTitle = (title: DownloadsTitle): title is Title => title.meta !== null;

const Downloads = () => {
    const { t } = useTranslation();
    const toast = useToast();
    const profile = useProfile();
    const streamingServer = useStreamingServer();
    const { titles: allTitles, loaded, enabled, unreachable, refresh, retry, remove, toggle } = useDownloads(true);
    const [selection, setSelection] = useState<Set<string> | null>(null);
    const selectRef = useRef<HTMLDivElement>(null);
    const cancelRef = useRef<HTMLDivElement>(null);
    const selecting = selection !== null;
    const selectingRef = useRef(selecting);

    const titles = useMemo(() => allTitles.filter(isTitle), [allTitles]);
    const files = useMemo(() => allTitles.find((title) => title.meta === null)?.items ?? [], [allTitles]);

    useEffect(() => {
        if (enabled) {
            refresh();
        }
    }, [enabled, refresh]);

    useEffect(() => {
        if (selectingRef.current !== selecting) {
            selectingRef.current = selecting;
            (selecting ? cancelRef : selectRef).current?.focus();
        }
    }, [selecting]);

    const variant = useMemo((): Variant | 'loading' | null => {
        if (profile.auth === null) return 'login';
        if (streamingServer.ipcKey === null) return 'web';
        if (unreachable) return profile.features.downloads ? 'server' : 'supporter';
        if (!enabled || !loaded) return 'loading';
        if (allTitles.length === 0) return profile.features.downloads ? 'empty' : 'supporter';
        return null;
    }, [profile.auth, profile.features.downloads, streamingServer.ipcKey, unreachable, enabled, loaded, allTitles.length]);

    const summary = useMemo(() => {
        const size = allTitles.reduce((sum, title) => sum + title.size, 0);
        return [
            ...(titles.length > 0 ? [t('DOWNLOADS_TITLES', { count: titles.length })] : []),
            formatSize(size),
        ].join(' · ');
    }, [allTitles, titles.length, t]);

    const selected = useMemo(() => {
        const selectedTitles = titles.filter(({ meta }) => selection?.has(meta.id));
        const selectedFiles = files.filter(({ id }) => selection?.has(id));
        return {
            titles: selectedTitles,
            files: selectedFiles,
            count: selectedTitles.length + selectedFiles.length,
            items: selectedTitles.reduce((sum, title) => sum + title.items.length, 0) + selectedFiles.length,
            size: selectedTitles.reduce((sum, title) => sum + title.size, 0) + selectedFiles.reduce((sum, item) => sum + item.total, 0),
        };
    }, [titles, files, selection]);

    const startSelection = useCallback(() => setSelection(new Set()), []);
    const endSelection = useCallback(() => setSelection(null), []);

    const toggleSelected = useCallback((id: string) => {
        setSelection((selection) => {
            const next = new Set(selection);
            if (!next.delete(id)) {
                next.add(id);
            }
            return next;
        });
    }, []);

    const onPlay = useCallback((href: string) => {
        window.location.href = href;
    }, []);

    const onRemoveTitle = useCallback((title: Title) => {
        const { meta, items } = title;
        items.forEach(({ id }) => remove(id));
        toast.show({
            type: 'success',
            title: t(items.length > 1 ? 'DOWNLOADS_REMOVED' : 'DOWNLOAD_REMOVED'),
            message: hasEpisodes(title) ? `${meta.name} · ${t('DOWNLOADS_EPISODES', { count: items.length })}` : meta.name,
            timeout: 4000,
        });
        selectRef.current?.focus();
    }, [remove, toast, t]);

    const onRemoveSelected = useCallback(() => {
        selected.titles.forEach(({ items }) => items.forEach(({ id }) => remove(id)));
        selected.files.forEach(({ id }) => remove(id));
        toast.show({
            type: 'success',
            title: t(selected.items > 1 ? 'DOWNLOADS_REMOVED' : 'DOWNLOAD_REMOVED'),
            message: formatSize(selected.size),
            timeout: 4000,
        });
        setSelection(null);
    }, [selected, remove, toast, t]);

    const showcase = variant === 'web' || variant === 'supporter' || variant === 'empty' ? variant : null;

    return (
        <MainNavBars className={classNames(styles['downloads'], { [styles['full']]: showcase !== null })} route={'downloads'}>
            {variant === 'login' || variant === 'server' ? <Placeholder variant={variant} onRetry={retry} /> : null}
            {showcase !== null ? <Showcase variant={showcase} /> : null}
            {
                variant === null ?
                    <div className={classNames(styles['content'], { [styles['selecting']]: selecting })}>
                        <div className={classNames(styles['header'], { [styles['selection']]: selecting })}>
                            {
                                selecting ?
                                    <SelectionBar ref={cancelRef} count={selected.count} size={selected.size} onCancel={endSelection} onRemove={onRemoveSelected} />
                                    :
                                    <>
                                        <h1 className={styles['title']}>{t('DOWNLOADS')}</h1>
                                        <div className={styles['summary']}>{summary}</div>
                                        <div className={styles['spacer']} />
                                        <Button ref={selectRef} className={styles['select']} onClick={startSelection}>
                                            {t('SELECT')}
                                        </Button>
                                    </>
                            }
                        </div>
                        {
                            titles.length > 0 ?
                                <div className={styles['titles']}>
                                    {
                                        titles.map((title) => (
                                            <TitleItem
                                                key={title.meta.id}
                                                title={title}
                                                selecting={selecting}
                                                selected={selection?.has(title.meta.id) ?? false}
                                                onToggle={toggle}
                                                onToggleSelected={toggleSelected}
                                                onPlay={onPlay}
                                                onRemove={onRemoveTitle}
                                            />
                                        ))
                                    }
                                </div>
                                : null
                        }
                        {
                            files.length > 0 ?
                                <>
                                    <div className={styles['files-heading']}>{t('DOWNLOADS_OTHER_FILES')}</div>
                                    <div className={styles['files']}>
                                        {
                                            files.map((item) => (
                                                <FileItem
                                                    key={item.id}
                                                    item={item}
                                                    selecting={selecting}
                                                    selected={selection?.has(item.id) ?? false}
                                                    onToggle={toggle}
                                                    onToggleSelected={toggleSelected}
                                                />
                                            ))
                                        }
                                    </div>
                                </>
                                : null
                        }
                    </div>
                    : null
            }
        </MainNavBars>
    );
};

export default withCoreSuspender(Downloads);
