// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const classnames = require('classnames');
const debounce = require('lodash.debounce');
const useReorderCatalogs = require('./useReorderCatalogs');
const { useTranslation } = require('react-i18next');
const { MainNavBars, MetaRow, ContinueWatchingItem, MetaItem, StreamingServerWarning, useStreamingServer, useNotifications, withCoreSuspender, getVisibleChildrenRange, EventModal, Button, ModalDialog, useBinaryState, Checkbox } = require('stremio/common');
const useBoard = require('./useBoard');
const useContinueWatchingPreview = require('./useContinueWatchingPreview');
const styles = require('./styles');
const { DragDropContext, Droppable, Draggable } = require('react-beautiful-dnd');
const { default: Icon } = require('@stremio/stremio-icons/react');

const THRESHOLD = 5;

const reorder = (list, startIndex, endIndex) => {
    const result = Array.from(list);
    const [item] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, item);
    return { startIndex, endIndex };
};

const getItemStyle = (isDragging, draggableStyle) => ({
    backgroundColor:  isDragging ? 'rgba(218, 209, 255, 0.2)' : ' ',
    paddingLeft: isDragging ? '1.5rem' : ' ',
    cursor: isDragging ? 'all-scroll' : 'pointer',
    ...draggableStyle
});

const getLabelStyle = (isDragging) => ({
    opacity: isDragging ? 1 : ' ',
});

const Board = () => {
    const { t } = useTranslation();
    const streamingServer = useStreamingServer();
    const continueWatchingPreview = useContinueWatchingPreview();
    const [board, loadBoardRows] = useBoard();
    const notifications = useNotifications();
    const [customizeOpen, openCustomize, closeCustomize] = useBinaryState();
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();
    const boardCatalogsOffset = continueWatchingPreview.items.length > 0 ? 1 : 0;
    const scrollContainerRef = React.useRef();

    const onVisibleRangeChange = React.useCallback(() => {
        const range = getVisibleChildrenRange(scrollContainerRef.current);
        if (range === null) return;

        const start = Math.max(0, range.start - boardCatalogsOffset - THRESHOLD);
        const end = range.end - boardCatalogsOffset + THRESHOLD;
        if (end < start) return;

        loadBoardRows({ start, end });
    }, [boardCatalogsOffset]);

    const onScroll = React.useCallback(debounce(onVisibleRangeChange, 250), [onVisibleRangeChange]);
    React.useLayoutEffect(() => {
        onVisibleRangeChange();
    }, [board.catalogs, onVisibleRangeChange]);

    const onDragEnd = (result) => {
        if (!result.destination) return;
        if (result.destination.index === result.source.index) return;

        const { startIndex, endIndex } = reorder(addonsSettingsOptions, result.source.index, result.destination.index);
        addonsSettingsOptions[startIndex].onMove(endIndex);
    };

    const closeCustomizeModal = () => {
        closeCustomize();
        loadBoardRows({ start: 0, end: addonsSettingsOptions.length });
    };

    return (
        <div className={styles['board-container']}>
            <EventModal />
            <MainNavBars className={styles['board-content-container']} route={'board'}>
                <div ref={scrollContainerRef} className={styles['board-content']} onScroll={onScroll}>
                    {
                        continueWatchingPreview.items.length > 0 ?
                            <MetaRow
                                className={classnames(styles['board-row'], styles['continue-watching-row'], 'animation-fade-in')}
                                title={t('BOARD_CONTINUE_WATCHING')}
                                catalog={continueWatchingPreview}
                                itemComponent={ContinueWatchingItem}
                                notifications={notifications}
                            />
                            :
                            null
                    }
                    {board.catalogs.map((catalog, index) => {
                        switch (catalog.content?.type) {
                            case 'Ready': {
                                return (
                                    <MetaRow
                                        key={index}
                                        className={classnames(styles['board-row'], styles[`board-row-${catalog.content.content[0].posterShape}`], 'animation-fade-in')}
                                        catalog={catalog}
                                        itemComponent={MetaItem}
                                    />
                                );
                            }
                            case 'Err': {
                                return (
                                    <MetaRow
                                        key={index}
                                        className={classnames(styles['board-row'], 'animation-fade-in')}
                                        catalog={catalog}
                                        message={catalog.content.content}
                                    />
                                );
                            }
                            default: {
                                return (
                                    <MetaRow.Placeholder
                                        key={index}
                                        className={classnames(styles['board-row'], styles['board-row-poster'], 'animation-fade-in')}
                                        catalog={catalog}
                                    />
                                );
                            }
                        }
                    })}
                    {
                        customizeOpen ? (
                            <ModalDialog onCloseRequest={closeCustomizeModal} className={styles['customize-addons-container']} title={'Customize Addons'}>
                                <DragDropContext onDragEnd={onDragEnd}>
                                    <Droppable droppableId={'droppable'}>
                                        {(provided) => (
                                            <div ref={provided.innerRef} {...provided.droppableProps}>
                                                {addonsSettingsOptions.map(({ icon, label, visibility, onChangeVisibility }, index) => (
                                                    <Draggable key={index} draggableId={`${index}`} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                style={getItemStyle(
                                                                    snapshot.isDragging,
                                                                    provided.draggableProps.style
                                                                )}
                                                                className={styles['addon-container']}
                                                            >
                                                                <div key={index} className={styles['option-container']}>
                                                                    <Icon className={styles['dots-icon']} name={'more-vertical'} />
                                                                    <Icon className={classnames(styles['dots-icon'], styles['last'])} name={'more-vertical'} />
                                                                    {
                                                                        icon ?
                                                                            <img src={icon} className={styles['addon-image']} />
                                                                            :
                                                                            <Icon className={styles['addon-icon']} name={'addons'} />
                                                                    }
                                                                    <div className={styles['label']} style={getLabelStyle(snapshot.isDragging)}>
                                                                        {label}
                                                                    </div>
                                                                </div>
                                                                <Checkbox className={styles['option-checkbox']} checked={visibility} onClick={onChangeVisibility} />
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            </ModalDialog>
                        ) : null
                    }

                    {
                        board.catalogs !== null ?
                            <div className={styles['customize-container']}>
                                <Button className={styles['customize-button']} onClick={openCustomize}>
                                    {t('CUSTOMIZE_BUTTON')}
                                </Button>
                            </div>
                            :
                            null
                    }
                </div>
            </MainNavBars>
            {
                streamingServer.settings !== null && streamingServer.settings.type === 'Err' ?
                    <StreamingServerWarning className={styles['board-warning-container']} />
                    :
                    null
            }
        </div>
    );
};

const BoardFallback = () => (
    <div className={styles['board-container']}>
        <MainNavBars className={styles['board-content-container']} route={'board'} />
    </div>
);

module.exports = withCoreSuspender(Board, BoardFallback);
