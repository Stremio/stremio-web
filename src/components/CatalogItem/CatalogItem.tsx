// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useCore } from 'stremio/core';
import MetaItem from 'stremio/components/MetaItem';

type Props = (MetaItemPreviewCatalogsWithExtra | MetaItemPreviewDiscover) & {
    className?: string,
    'data-index'?: number,
    onClick?: React.MouseEventHandler<HTMLElement>,
};

const CatalogItem = ({ className, onClick, 'data-index': dataIndex, ...metaItem }: Props) => {
    const { t } = useTranslation();
    const core = useCore();
    const { type, name, poster, posterShape, deepLinks, inLibrary, watched } = metaItem;

    const options = useMemo(() => [
        { label: inLibrary ? t('REMOVE_FROM_LIB') : t('ADD_TO_LIB'), value: 'library' },
        { label: watched ? t('CTX_MARK_UNWATCHED') : t('CTX_MARK_WATCHED'), value: 'watched' },
    ], [inLibrary, watched, t]);

    const optionOnSelect = ({ value }: { value: string }) => {
        switch (value) {
            case 'library': {
                core.transport.dispatch({
                    action: 'Ctx',
                    args: inLibrary ?
                        { action: 'RemoveFromLibrary', args: metaItem.id }
                        :
                        { action: 'AddToLibrary', args: metaItem }
                });

                break;
            }
            case 'watched': {
                core.transport.dispatch({
                    action: 'Ctx',
                    args: {
                        action: 'MetaItemMarkAsWatched',
                        args: {
                            meta_item: metaItem,
                            is_watched: !watched
                        }
                    }
                });

                break;
            }
        }
    };

    return (
        <MetaItem
            className={className}
            type={type}
            name={name}
            poster={poster}
            posterShape={posterShape}
            deepLinks={deepLinks}
            watched={watched}
            options={options}
            optionOnSelect={optionOnSelect}
            onClick={onClick}
            data-index={dataIndex}
        />
    );
};

export default memo(CatalogItem);
