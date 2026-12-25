// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const classnames = require('classnames');
const useTranslate = require('stremio/common/useTranslate');
const { default: useVisibleCatalogs } = require('stremio/common/useVisibleCatalogs');
const { useStreamingServer, useNotifications, withCoreSuspender, useProfile } = require('stremio/common');
const { default: useDownloads } = require('stremio/common/useDownloads');
const { default: useOnline } = require('stremio/common/useOnline');
const { CatalogItem, ContinueWatchingItem, EventModal, LiveTvContinueWatchingItem, MainNavBars, MetaItem, MetaRow } = require('stremio/components');
const useBoard = require('./useBoard');
const useContinueWatchingPreview = require('./useContinueWatchingPreview');
const { default: useLiveTvContinueWatching } = require('./useLiveTvContinueWatching');
const { default: Spotlight, Placeholder: SpotlightPlaceholder } = require('./Spotlight');
const { default: useScrolledPast } = require('./Spotlight/useScrolledPast');
const styles = require('./styles');
const { default: StreamingServerWarning } = require('./StreamingServerWarning');
const { default: WelcomeSupportersModal } = require('stremio/components/WelcomeSupportersModal');
const { default: RemoteNotification } = require('stremio/components/RemoteNotification');

const THRESHOLD = 5;

const Board = () => {
    const t = useTranslate();
    const streamingServer = useStreamingServer();
    const continueWatchingPreview = useContinueWatchingPreview();
    const liveTvContinueWatching = useLiveTvContinueWatching();
    const [board, loadBoardRows, loadNextPage] = useBoard();
    const notifications = useNotifications();
    const profile = useProfile();
    const online = useOnline();
    const downloads = useDownloads(false);
    const downloadedTitles = React.useMemo(() => {
        return downloads.titles.filter(({ meta, items }) => meta !== null && items.some(({ status }) => status === 'Finished'));
    }, [downloads.titles]);
    const continueWatching = React.useMemo(() => ({
        ...continueWatchingPreview,
        items: continueWatchingPreview.items.map((item) => {
            const downloaded = item.state.videoId !== null ?
                downloads.itemsByVideoId.get(item.state.videoId)?.status === 'Finished'
                :
                downloadedTitles.some(({ meta }) => meta.id === item._id);
            return { ...item, downloaded, dimmed: !online && downloads.canAdd && !downloaded };
        }),
    }), [continueWatchingPreview, downloadedTitles, downloads.itemsByVideoId, online, downloads.canAdd]);
    const downloadsCatalog = React.useMemo(() => ({
        items: downloadedTitles.map(({ meta, images, deepLinks }) => ({
            id: meta.id,
            type: meta.type,
            name: meta.name,
            poster: images.poster,
            posterShape: 'poster',
            deepLinks,
        })),
        deepLinks: { library: '#/downloads' },
    }), [downloadedTitles]);
    const liveTvCatalog = React.useMemo(() => ({
        items: (Array.isArray(liveTvContinueWatching.items) ? liveTvContinueWatching.items : [])
            .map((item) => ({ ...item, posterShape: 'landscape' })),
    }), [liveTvContinueWatching.items]);
    const spotlightItems = board.spotlight?.type === 'Ready' ? board.spotlight.content : [];
    const spotlightVisible = spotlightItems.length > 0 || board.spotlight?.type === 'Loading';
    const boardCatalogsOffset =
        (spotlightVisible ? 1 : 0) +
        (continueWatchingPreview.items.length > 0 ? 1 : 0) +
        (liveTvCatalog.items.length > 0 ? 1 : 0) +
        (!online && downloadsCatalog.items.length > 0 ? 1 : 0);
    const showStreamingServerWarning = React.useMemo(() => {
        return streamingServer.settings !== null && streamingServer.settings.type === 'Err' && (
            isNaN(profile.settings.streamingServerWarningDismissed.getTime()) ||
            profile.settings.streamingServerWarningDismissed.getTime() < Date.now());
    }, [profile.settings, streamingServer.settings]);
    const { catalogRows, scrollContainerRef, onScroll } = useVisibleCatalogs({
        catalogs: board.catalogs,
        loadRange: loadBoardRows,
        leadingRows: boardCatalogsOffset,
        preloadRows: THRESHOLD,
    });
    const spotlightSentinelRef = React.useRef(null);
    const scrolledPastSpotlight = useScrolledPast(spotlightSentinelRef, scrollContainerRef, spotlightItems.length > 0);
    return (
        <div className={styles['board-container']}>
            <EventModal />
            <RemoteNotification catalogs={board.catalogs} watching={continueWatchingPreview.items} />
            <MainNavBars className={classnames(styles['board-content-container'], { [styles['with-spotlight']]: spotlightVisible, [styles['scrolled']]: scrolledPastSpotlight })} route={'board'}>
                <div ref={scrollContainerRef} className={styles['board-content']} onScroll={onScroll}>
                    {
                        spotlightItems.length > 0 ?
                            <Spotlight
                                key={spotlightItems[0].id}
                                className={styles['board-spotlight']}
                                items={spotlightItems}
                                sentinelRef={spotlightSentinelRef}
                            />
                            :
                            spotlightVisible ?
                                <SpotlightPlaceholder className={styles['board-spotlight']} />
                                :
                                null
                    }
                    {
                        continueWatchingPreview.items.length > 0 ?
                            <MetaRow
                                className={classnames(styles['board-row'], styles['continue-watching-row'], 'animation-fade-in')}
                                title={t.string('BOARD_CONTINUE_WATCHING')}
                                catalog={continueWatching}
                                itemComponent={ContinueWatchingItem}
                                scrollable={true}
                                notifications={notifications}
                            />
                            :
                            null
                    }
                    {
                        !online && downloadsCatalog.items.length > 0 ?
                            <MetaRow
                                className={classnames(styles['board-row'], styles['board-row-poster'], 'animation-fade-in')}
                                title={t.string('DOWNLOADS')}
                                catalog={downloadsCatalog}
                                itemComponent={MetaItem}
                                scrollable={true}
                            />
                            :
                            null
                    }
                    {
                        liveTvCatalog.items.length > 0 ?
                            <MetaRow
                                className={classnames(styles['board-row'], styles['board-row-landscape'], 'animation-fade-in')}
                                title={t.string('BOARD_CONTINUE_WATCHING_LIVE')}
                                catalog={liveTvCatalog}
                                itemComponent={LiveTvContinueWatchingItem}
                                scrollable={true}
                                notifications={notifications}
                            />
                            :
                            null
                    }
                    {catalogRows.map(({ catalog, index }) => {
                        const key = catalog.deepLinks?.discover ?? `${catalog.addon?.manifest?.id ?? ''}:${catalog.type}:${catalog.id}:${index}`;
                        switch (catalog.content?.type) {
                            case 'Ready': {
                                return (
                                    <MetaRow
                                        key={key}
                                        className={classnames(styles['board-row'], styles[`board-row-${catalog.content.content[0].posterShape}`], 'animation-fade-in')}
                                        catalog={catalog}
                                        itemComponent={CatalogItem}
                                        scrollable={true}
                                        catalogIndex={index}
                                        onLoadNextPage={loadNextPage}
                                        hasMore={Boolean(catalog.nextPage)}
                                        loadingMore={Boolean(catalog.loadingNextPage)}
                                    />
                                );
                            }
                            case 'Err': {
                                if (catalog.content.content !== 'EmptyContent') {
                                    return (
                                        <MetaRow
                                            key={key}
                                            className={classnames(styles['board-row'], 'animation-fade-in')}
                                            catalog={catalog}
                                            message={catalog.content.content}
                                        />
                                    );
                                }
                                return null;
                            }
                            default: {
                                return (
                                    <MetaRow.Placeholder
                                        key={key}
                                        className={classnames(styles['board-row'], styles['board-row-poster'], 'animation-fade-in')}
                                        catalog={catalog}
                                        title={t.catalogTitle(catalog)}
                                    />
                                );
                            }
                        }
                    })}
                </div>
            </MainNavBars>
            {
                showStreamingServerWarning ?
                    <StreamingServerWarning className={styles['board-warning-container']} />
                    :
                    null
            }
            <WelcomeSupportersModal />
        </div>
    );
};

const BoardFallback = () => (
    <div className={styles['board-container']}>
        <MainNavBars className={styles['board-content-container']} route={'board'} />
    </div>
);

module.exports = withCoreSuspender(Board, BoardFallback);
