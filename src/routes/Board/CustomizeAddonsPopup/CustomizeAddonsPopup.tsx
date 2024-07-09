// Copyright (C) 2017-2024 Smart code 203358507

import React, { useState, useRef } from 'react';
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
    id: string,
    icon?: string,
    label: string,
    visibility: boolean,
    onChangeVisibility: () => void,
    onMove: (newPosition: number) => void,
};

const CustomizeAddonsPopup = ({ onCloseRequest }: Props) => {
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();

    const categoryOptions: CategoryOptions = addonsSettingsSelect.options.sort((a: CategoryOption, b: CategoryOption) => a.label.localeCompare(b.label));

    const onCategorySelect = (value: string) => {
        addonsSettingsSelect.onSelect({ value });
    };

    const [isDragging, setIsDragging] = useState<number | undefined>(undefined);

    const containerRef = useRef<HTMLDivElement | null>(null);

    const detectLeftClick = (e: PointerEvent) => {
        return e.button === 0;
      };

    const dragStart = (e: PointerEvent, index: number) => {
        const oldIndex = index;
        if (!detectLeftClick(e)) return;

        setIsDragging(index);

        const container = containerRef.current;
        const items = [...(container!.childNodes as any)];
        const dragItem = items[index];
        const itemsBelowDragItem = items.slice(index + 1);
        const notDragItems = items.filter((_: any, i: number) => i !== index);

        const dragBoundingRect = dragItem.getBoundingClientRect();

        // distance between two cards
        const space = items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().bottom;

        // set style for dragItem mouse down
        dragItem.style.position = 'fixed';
        dragItem.style.zIndex = '5000';
        dragItem.style.width = dragBoundingRect.width + 'px';
        dragItem.style.height = dragBoundingRect.height + 'px';
        dragItem.style.top = dragBoundingRect.top + 'px';
        dragItem.style.left = dragBoundingRect.left + 'px';
        dragItem.style.cursor = 'grabbing';

        // create alternate div element when dragItem position is fixed
        const div = document.createElement('div');
        div.id = 'div-temp';
        div.style.width = dragBoundingRect.width + 'px';
        div.style.height = dragBoundingRect.height + 'px';
        div.style.pointerEvents = 'none';
        container!.appendChild(div);

        const distance = dragBoundingRect.height + space;

        itemsBelowDragItem.forEach(item => {
            item.style.transform = `translateY(${distance}px)`;
        });

        // get the original coordinates of the mouse pointer
        let x = e.clientX;
        let y = e.clientY;
        
        const dragMove = (e: PointerEvent) => {
            const posX = e.clientX - x;
            const posY = e.clientY - y;
            
            dragItem.style.transform = `translate(${posX}px, ${posY}px)`;
            
            notDragItems.forEach((item: any) => {
                const rect1 = dragItem.getBoundingClientRect();
                const rect2 = item.getBoundingClientRect();
                
                let isOverlapping = rect1.y < rect2.y + (rect2.height / 2) && rect1.y + (rect1.height / 2) > rect2.y;
                
                if (isOverlapping) {
                    if (item.getAttribute('style')) {
                        item.style.transform = '';
                        index++;
                    } else {
                        item.style.transform = `translateY(${distance}px)`;
                        index--;
                    }
                }
            });
        }
        
        document.onpointermove = dragMove;

        const dragEnd = () => {
            addonsSettingsOptions[oldIndex].onMove(index);

            document.onpointerup = null;
            document.onpointermove = null;

            dragItem.style.position = '';
            dragItem.style.zIndex = '';
            dragItem.style.width = '';
            dragItem.style.height = '';
            dragItem.style.top = '';
            dragItem.style.left = '';
            dragItem.style.cursor = '';
            dragItem.style.transform = '';

            container!.removeChild(div);

            items.forEach((item: any) => item.style.transform = '');

            setIsDragging(undefined);
        }

        document.onpointerup = dragEnd;
    }

    return (
        <ModalDialog onCloseRequest={onCloseRequest} className={styles['customize-addons-container']} title={'Customize Addons'}>
            <Chips className={styles['options-container']} options={categoryOptions} selected={addonsSettingsSelect.selected[0]} onSelect={onCategorySelect} />
            <div className={styles['addons-list']} ref={containerRef}>
                {addonsSettingsOptions.map((addon: AddonOptions, index: number) => (
                    <div
                        key={index}
                        onPointerDown={(e: any) => dragStart(e, index)}
                        className={classNames(styles['addon-container'], { [styles['drag-over']]: isDragging === index })}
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
