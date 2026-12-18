// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { withCoreSuspender, useProfile, useProfiles, useStreamingServer, useToast } from 'stremio/common';
import { useCore } from 'stremio/core';
import useDownloads from 'stremio/common/useDownloads';
import { Button, MainNavBars } from 'stremio/components';
import TitleItem from './TitleItem';
import FileItem from './FileItem';
import ProfileSection from './ProfileSection';
import SelectionBar from './SelectionBar';
import Placeholder from './Placeholder';
import type { Variant as PlaceholderVariant } from './Placeholder';
import Showcase from './Showcase';
import type { Variant as ShowcaseVariant } from './Showcase';
import { formatSize, getTotalSize, hasEpisodes } from './format';
import styles from './Downloads.less';

type Variant = PlaceholderVariant | ShowcaseVariant;

type PendingRemoval = {
    ids: Set<string>,
    total: number,
    removed: number,
    message: string,
};

const isTitle = (title: DownloadsTitle): title is DownloadedTitle => title.meta !== null;

const getKey = ({ meta, ownerProfileId }: DownloadedTitle) => `${ownerProfileId}/${meta.id}`;

const Downloads = () => {
    const { t } = useTranslation();
    const core = useCore();
    const toast = useToast();
    const profile = useProfile();
    const { userProfiles } = useProfiles();
    const streamingServer = useStreamingServer();
    const { titles: allTitles, otherTitles, loaded, enabled, unreachable, refresh, retry, remove, toggle } = useDownloads(true, true);
    const [selection, setSelection] = useState<Set<string> | null>(null);
    const selectRef = useRef<HTMLDivElement>(null);
    const cancelRef = useRef<HTMLDivElement>(null);
    const pendingRemovalsRef = useRef<PendingRemoval[]>([]);
    const selecting = selection !== null;
    const selectingRef = useRef(selecting);

    const titles = useMemo(() => allTitles.filter(isTitle), [allTitles]);
    const files = useMemo(() => allTitles.find((title) => title.meta === null)?.items ?? [], [allTitles]);
    const sections = useMemo(() => {
        const isOwnedBy = (title: DownloadedTitle, profile: UserProfile) => title.ownerProfileId === profile._id;
        const others = otherTitles.filter(isTitle);
        return [
            ...userProfiles.map((profile) => ({ profile, titles: others.filter((title) => isOwnedBy(title, profile)) })),
            { profile: undefined, titles: others.filter((title) => !userProfiles.some((profile) => isOwnedBy(title, profile))) },
        ].filter(({ titles }) => titles.length > 0);
    }, [otherTitles, userProfiles]);
    const ownEmpty = allTitles.length === 0;
    const empty = ownEmpty && sections.length === 0;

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
        if (empty) return profile.features.downloads ? 'empty' : 'supporter';
        return null;
    }, [profile.auth, profile.features.downloads, streamingServer.ipcKey, unreachable, enabled, loaded, empty]);

    const summary = useMemo(() => {
        return [
            ...(titles.length > 0 ? [t('DOWNLOADS_TITLES', { count: titles.length })] : []),
            ...(allTitles.length > 0 ? [formatSize(getTotalSize(allTitles))] : []),
        ].join(' · ');
    }, [allTitles, titles.length, t]);

    const selected = useMemo(() => {
        const selectedTitles = [...titles, ...sections.flatMap(({ titles }) => titles)].filter((title) => selection?.has(getKey(title)));
        const selectedFiles = files.filter(({ id }) => selection?.has(id));
        return {
            titles: selectedTitles,
            files: selectedFiles,
            count: selectedTitles.length + selectedFiles.length,
            items: selectedTitles.reduce((sum, title) => sum + title.items.length, 0) + selectedFiles.length,
            size: getTotalSize(selectedTitles) + selectedFiles.reduce((sum, item) => sum + item.total, 0),
        };
    }, [titles, sections, files, selection]);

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

    useEffect(() => {
        const settleRemoval = (id: string, succeeded: boolean) => {
            const index = pendingRemovalsRef.current.findIndex((batch) => batch.ids.has(id));
            if (index === -1) return;
            const batch = pendingRemovalsRef.current[index];
            batch.ids.delete(id);
            if (succeeded) {
                batch.removed += 1;
            }
            if (batch.ids.size === 0) {
                pendingRemovalsRef.current.splice(index, 1);
                if (batch.removed > 0) {
                    toast.show({
                        type: 'success',
                        title: t(batch.removed > 1 ? 'DOWNLOADS_REMOVED' : 'DOWNLOAD_REMOVED'),
                        message: batch.removed === batch.total ? batch.message : undefined,
                        timeout: 4000,
                    });
                }
            }
        };
        const onCoreEvent = (name: string, data?: { id?: string }) => {
            if (name === 'DownloadRemoved' && typeof data?.id === 'string') {
                settleRemoval(data.id, true);
            }
        };
        const onCoreError = (source: CoreEvent) => {
            const id = (source.args as { id?: string } | undefined)?.id;
            if (source.event === 'DownloadRemoved' && typeof id === 'string') {
                settleRemoval(id, false);
            }
        };
        core.on('event', onCoreEvent);
        core.on('error', onCoreError);
        return () => {
            core.off('event', onCoreEvent);
            core.off('error', onCoreError);
        };
    }, [core, toast, t]);

    const onRemoveTitle = useCallback((title: DownloadedTitle) => {
        const { meta, items } = title;
        const ids = items.map(({ id }) => id);
        if (ids.length > 0) {
            pendingRemovalsRef.current.push({
                ids: new Set(ids),
                total: ids.length,
                removed: 0,
                message: hasEpisodes(title) ? `${meta.name} · ${t('DOWNLOADS_EPISODES', { count: ids.length })}` : meta.name,
            });
            ids.forEach(remove);
        }
        selectRef.current?.focus();
    }, [remove, t]);

    const onRemoveSelected = useCallback(() => {
        const ids = [
            ...selected.titles.flatMap(({ items }) => items.map(({ id }) => id)),
            ...selected.files.map(({ id }) => id),
        ];
        if (ids.length > 0) {
            pendingRemovalsRef.current.push({
                ids: new Set(ids),
                total: ids.length,
                removed: 0,
                message: formatSize(selected.size),
            });
            ids.forEach(remove);
        }
        setSelection(null);
    }, [selected, remove]);

    const renderTitles = (titles: DownloadedTitle[], own: boolean) => (
        <div className={styles['titles']}>
            {
                titles.map((title) => {
                    const key = getKey(title);
                    return (
                        <TitleItem
                            key={key}
                            id={key}
                            title={title}
                            own={own}
                            selecting={selecting}
                            selected={selection?.has(key) ?? false}
                            onToggle={toggle}
                            onToggleSelected={toggleSelected}
                            onRemove={onRemoveTitle}
                        />
                    );
                })
            }
        </div>
    );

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
                        {ownEmpty && profile.features.downloads ? <Showcase variant={'empty'} band={true} /> : null}
                        {
                            titles.length > 0 ?
                                renderTitles(titles, true)
                                : null
                        }
                        {
                            sections.map(({ profile, titles }) => (
                                <ProfileSection key={profile?._id ?? ''} profile={profile} titles={titles}>
                                    {renderTitles(titles, false)}
                                </ProfileSection>
                            ))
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
