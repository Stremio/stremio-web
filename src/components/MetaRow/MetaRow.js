// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const ReactIs = require('react-is');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { default: Button } = require('stremio/components/Button');
const CONSTANTS = require('stremio/common/CONSTANTS');
const useTranslate = require('stremio/common/useTranslate');
const MetaRowPlaceholder = require('./MetaRowPlaceholder');
const { default: useHorizontalRow } = require('./useHorizontalRow');
const styles = require('./styles');

const itemClassName = (shape) => classnames(styles['meta-item'], styles['poster-shape-poster'], styles[`poster-shape-${shape}`]);

const itemKey = (item, index) => {
    const id = item.id || item._id || item.channel?.id;
    return id ? `id:${id}` : `index:${index}`;
};

const MetaRow = ({ className, title, catalog, message, itemComponent, notifications, scrollable = false, catalogIndex, hasMore, loadingMore, onLoadNextPage }) => {
    const t = useTranslate();

    const catalogTitle = React.useMemo(() => {
        return title ?? t.catalogTitle(catalog);
    }, [title, catalog, t.catalogTitle]);

    const items = React.useMemo(() => {
        return catalog?.items ?? catalog?.content?.content;
    }, [catalog]);

    const mixedShapes = React.useMemo(() => {
        if (!scrollable || !Array.isArray(items) || items.length < 2) return false;
        const firstShape = items[0]?.posterShape ?? 'poster';
        return items.some((item) => (item?.posterShape ?? 'poster') !== firstShape);
    }, [scrollable, items]);

    const href = React.useMemo(() => {
        return catalog?.deepLinks?.discover ?? catalog?.deepLinks?.library;
    }, [catalog]);

    const { containerRef, visibleCount, canScrollLeft, canScrollRight, scroll } = useHorizontalRow({
        itemCount: scrollable ? items.length : 0,
        catalogIndex,
        hasMore,
        loadingMore,
        onLoadNextPage,
    });

    return (
        <div className={classnames(className, styles['meta-row-container'])}>
            <div className={styles['header-container']}>
                <div className={styles['title-container']}>
                    {
                        typeof catalogTitle === 'string' && catalogTitle.length > 0 ?
                            <div className={styles['title']} title={catalogTitle}>{catalogTitle}</div>
                            :
                            null
                    }
                </div>
                {
                    scrollable && (canScrollLeft || canScrollRight) &&
                        <div className={styles['scroll-controls']}>
                            <Button
                                className={styles['scroll-button']}
                                role={'button'}
                                aria-label={t.string('BUTTON_PREV')}
                                tabIndex={-1}
                                data-gamepad-skip
                                disabled={!canScrollLeft}
                                onClick={() => scroll(-1)}
                            >
                                <Icon className={styles['icon']} name={'chevron-back'} />
                            </Button>
                            <Button
                                className={styles['scroll-button']}
                                role={'button'}
                                aria-label={t.string('BUTTON_NEXT')}
                                tabIndex={-1}
                                data-gamepad-skip
                                disabled={!canScrollRight}
                                onClick={() => scroll(1)}
                            >
                                <Icon className={styles['icon']} name={'chevron-forward'} />
                            </Button>
                        </div>
                }
                {
                    href ?
                        <Button className={styles['see-all-container']} title={t.string('BUTTON_SEE_ALL')} href={href} tabIndex={-1}>
                            <div className={styles['label']}>{t.string('BUTTON_SEE_ALL')}</div>
                            <Icon className={styles['icon']} name={'chevron-forward'} />
                        </Button>
                        :
                        null
                }
            </div>
            {
                typeof message === 'string' && message.length > 0 ?
                    <div className={styles['message-container']} title={message}>{message}</div>
                    :
                    <div ref={scrollable ? containerRef : null} className={classnames(styles['meta-items-container'], { [styles['scrollable']]: scrollable, [styles['mixed-shapes']]: mixedShapes })}>
                        {
                            ReactIs.isValidElementType(itemComponent) ?
                                items.slice(0, scrollable ? visibleCount : CONSTANTS.CATALOG_PREVIEW_SIZE).map((item, index) => {
                                    return React.createElement(itemComponent, {
                                        ...item,
                                        key: scrollable ? itemKey(item, index) : index,
                                        className: itemClassName(item.posterShape),
                                        notifications,
                                    });
                                })
                                :
                                null
                        }
                        {!scrollable && Array(Math.max(0, CONSTANTS.CATALOG_PREVIEW_SIZE - items.length)).fill(null).map((_, index) => (
                            <div key={index} className={classnames(styles['meta-item'], styles['poster-shape-poster'])} />
                        ))}
                        {scrollable && loadingMore && [0, 1, 2].map((index) => (
                            <div key={index} aria-hidden={true} className={classnames(itemClassName(items[0]?.posterShape), styles['loading-item'])}>
                                <div className={styles['loading-poster']} />
                            </div>
                        ))}
                    </div>
            }
        </div>
    );
};

const MemoMetaRow = React.memo(MetaRow);

MemoMetaRow.Placeholder = MetaRowPlaceholder;

MetaRow.propTypes = {
    className: PropTypes.string,
    title: PropTypes.string,
    message: PropTypes.string,
    catalog: PropTypes.shape({
        id: PropTypes.string,
        name: PropTypes.string,
        type: PropTypes.string,
        addon: PropTypes.shape({
            manifest: PropTypes.shape({
                id: PropTypes.string,
                name: PropTypes.string,
            }),
        }),
        content: PropTypes.shape({
            content: PropTypes.oneOfType([
                PropTypes.string,
                PropTypes.arrayOf(PropTypes.shape({
                    posterShape: PropTypes.string,
                })),
            ]),
        }),
        items: PropTypes.arrayOf(PropTypes.shape({
            posterShape: PropTypes.string,
        })),
        deepLinks: PropTypes.shape({
            discover: PropTypes.string,
            library: PropTypes.string,
        }),
    }),
    itemComponent: PropTypes.elementType,
    notifications: PropTypes.object,
    scrollable: PropTypes.bool,
    catalogIndex: PropTypes.number,
    hasMore: PropTypes.bool,
    loadingMore: PropTypes.bool,
    onLoadNextPage: PropTypes.func,
    openCustomize: PropTypes.func,
    ctx: PropTypes.object,
};

module.exports = MemoMetaRow;
