// Copyright (C) 2017-2024 Smart code 203358507

import React, { memo, useCallback, useState } from 'react';
import Item from './Item';
import styles from './SortableList.less';

type Item = {
    id: string,
    icon: string,
    label: string,
    position: number,
    active: boolean,
};

type Props = {
    items: Item[],
    onPositionChanged: (id: string, index: number) => void,
    onActiveChanged: (id: string, state: boolean) => void,
};

const SortableList = memo(({ items, onPositionChanged, onActiveChanged }: Props) => {
    const [sourceId, setSourceId] = useState<string | null>(null);
    const [destinationIndex, setDestinationIndex] = useState<number | null>(null);

    const onSourceChange = (id: string) => {
        setSourceId(id);
    };

    const onDestinationChange = (index: number) => {
        setDestinationIndex(index);
    };

    const onConfirm = useCallback(() => {
        sourceId && destinationIndex !== null && onPositionChanged(sourceId, destinationIndex);
    }, [sourceId, destinationIndex]);

    const onCancel = () => {
        setSourceId(null);
        setDestinationIndex(null);
    };

    return (
        <div className={styles['sortable-list']}>
            {
                items.map((item, i) => (
                    <Item
                        key={i}
                        {...item}
                        onSourceChange={onSourceChange}
                        onDestinationChange={onDestinationChange}
                        onConfirm={onConfirm}
                        onCancel={onCancel}
                        onActiveChanged={onActiveChanged}
                    />
                ))
            }
        </div>
    );
});

export default SortableList;
