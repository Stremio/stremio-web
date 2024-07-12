// Copyright (C) 2017-2024 Smart code 203358507

import React, { useState } from 'react';
import { ModalDialog } from 'stremio/common';
import CategoryOption  from './CategoryOption';
import useReorderCatalogs from './useReorderCatalogs';
import styles from './CustomizeAddonsPopup.less';
import { Reorder } from 'framer-motion';
import Addon from './Addon';
import { useHandleReorderScroll } from './useHandleReorderScroll';

type Props = {
    onCloseRequest: () => void;
};

type CategoryOption = {
    label: string,
    value: string,
};

type CategoryOptions = CategoryOption[];

const mockupItems = [
    {
        icon: null,
        label: 'Cinemeta - Calendar videos - Series',
        visibility: false
    },
    {
        icon: null,
        label: 'Cinemeta - Popular - Movies',
        visibility: true
    },
    {
        icon: null,
        label: 'Cinemeta - Popular - Series',
        visibility: true
    },
    {
        icon: null,
        label: 'Cinemeta - Featured - Series',
        visibility: true
    },
    {
        icon: null,
        label: 'Cinemeta - Featured - S',
        visibility: true
    },
    {
        icon: null,
        label: 'Cinemeta - Featured - M',
        visibility: true
    },
    {
        icon: null,
        label: 'Cinemeta - Featured - F',
        visibility: true
    },
    {
        icon: 'https://johnserv531.github.io/gh-images/1586344884.jpg',
        label: 'Cinemeta - Featured - Laod',
        visibility: true
    },
    {
        icon: null,
        label:  'Public Domain Movies',
        visibility: true
    },
    {
        icon: null,
        label: 'YouTube',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 1',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 2',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 3',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 4',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 5',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 6',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 7',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 8',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 9',
        visibility: true
    },
    {
        icon: null,
        label: 'New Label 10',
        visibility: true
    },
];

const CustomizeAddonsPopup = ({ onCloseRequest }: Props) => {
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();

    const categoryOptions: CategoryOptions = addonsSettingsSelect.options.sort((a: CategoryOption, b: CategoryOption) => a.label.localeCompare(b.label));
    
    const onCategorySelect = (value: string) => {
        addonsSettingsSelect.onSelect({ value });
    };
    
    const [addonsOptions, setAddonsOptions] = useState(mockupItems); // mockup

    const { scrollerRef, onScroll, dragControls, onDrag, onDragStart, onDragEnd } = useHandleReorderScroll();

    return (
        <ModalDialog onCloseRequest={onCloseRequest} className={styles['customize-addons-container']} title={'Customize Addons'}>
            <div className={styles['category-options-container']}>
                {categoryOptions.map(({ label, value }) => {
                    const selected = addonsSettingsSelect.selected[0] === value
                    return (
                        <CategoryOption
                            key={value}
                            selected={selected}
                            label={label}
                            value={value}
                            onSelect={onCategorySelect}
                        />
                    )
                })}
            </div>
            <Reorder.Group as={'div'} axis={'y'} onReorder={setAddonsOptions} values={addonsOptions} className={styles['addons-list']} ref={scrollerRef} onScroll={onScroll}>
                {addonsOptions.map((addon: any) => (
                    <Addon addon={addon} key={addon.label} onDragEnd={onDragEnd} onDragStart={onDragStart} dragControls={dragControls} onDrag={onDrag} />
                ))}
            </Reorder.Group>
        </ModalDialog>
    );
};

export default CustomizeAddonsPopup;
