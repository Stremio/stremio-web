// Copyright (C) 2017-2024 Smart code 203358507

import React, { useState } from 'react';
import { Checkbox, ModalDialog, Chips } from 'stremio/common';
import classNames from 'classnames';
import styles from './CustomizeAddonsPopup.less';
import Icon from '@stremio/stremio-icons/react';
import useReorderCatalogs from './useReorderCatalogs';

type Props = {
    onCloseRequest: () => void;
};

type CategoryOption = {
    label: string,
    value: string,
}; 

type CategoryOptions = CategoryOption[];

type AddonOptions = {
    icon?: string,
    label: string,
    visibility: boolean,
    onChangeVisibility: () => void,
};

const CustomizeAddonsPopup = ({ onCloseRequest }: Props) => {
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();
    const [draggedItemIndex, setDraggedItemIndex] = useState<number | null>(null);
    const [dragOverItemIndex, setDragOverItemIndex] = useState<number | null>(null);

    const categoryOptions: CategoryOptions = addonsSettingsSelect.options.sort((a: CategoryOption, b: CategoryOption) => a.label.localeCompare(b.label));

    const onCategorySelect = (value: string) => {
        addonsSettingsSelect.onSelect({ value });
    };

    const handleDragStart = (index: number) => {
        setDraggedItemIndex(index);
    };

    const handleDragEnter = (index: number) => {
        setDragOverItemIndex(index);
    };

    const handleDragEnd = () => {
        if (draggedItemIndex !== null && dragOverItemIndex !== null) {
            const items = [...addonsSettingsOptions];
            const [reorderedItem] = items.splice(draggedItemIndex, 1);
            items.splice(dragOverItemIndex, 0, reorderedItem);
            items.forEach((item, index) => item.onMove(index));
        }

        setDraggedItemIndex(null);
        setDragOverItemIndex(null);
    };

    return (
        <ModalDialog onCloseRequest={onCloseRequest} className={styles['customize-addons-container']} title={'Customize Addons'}>
            <Chips className={styles['options-container']} options={categoryOptions} selected={addonsSettingsSelect.selected[0]} onSelect={onCategorySelect} />
            <div>
                {addonsSettingsOptions.map((addon: AddonOptions, index: number) => (
                    <div
                        key={index}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragEnd={handleDragEnd}
                        className={styles['addon-container']}
                    >
                        <div className={styles['option-container']}>
                            <Icon className={styles['dots-icon']} name={'more-vertical'} />
                            <Icon className={classNames(styles['dots-icon'], styles['last'])} name={'more-vertical'} />
                            {addon.icon ? (
                                <img src={addon.icon} className={styles['addon-image']} />
                            ) : (
                                <Icon className={styles['addon-icon']} name={'addons'} />
                            )}
                            <div className={styles['label']}>
                                {addon.label}
                            </div>
                        </div>
                        <Checkbox className={styles['option-checkbox']} checked={addon.visibility} onClick={addon.onChangeVisibility} />
                    </div>
                ))}
            </div>
        </ModalDialog>
    );
};

export default CustomizeAddonsPopup;

