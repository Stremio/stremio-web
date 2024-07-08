// Copyright (C) 2017-2024 Smart code 203358507

import React, { MouseEventHandler } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult, DraggableStateSnapshot, DraggableProvided, DroppableProvided, DraggingStyle, NotDraggingStyle } from 'react-beautiful-dnd';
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

const reorder = (list: AddonsOptions, startIndex: number, endIndex: number) => {
    const result = Array.from(list);
    const [item] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, item);
    return { startIndex, endIndex };
};

const getItemStyle = (isDragging: boolean, draggableStyle: DraggingStyle | NotDraggingStyle | undefined) => ({
    backgroundColor:  isDragging ? 'rgba(218, 209, 255, 0.2)' : ' ',
    cursor: isDragging ? 'all-scroll' : 'pointer',
    marginLeft: isDragging ? '0.5rem' : ' ',
    ...draggableStyle
});

const getLabelStyle = (isDragging: boolean) => ({
    opacity: isDragging ? 1 : ' ',
});


const CustomizeAddonsPopup = ({ onCloseRequest }: Props) => {
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();

    const onDragEnd = (result: DropResult) => {
        if (!result.destination) return;
        if (result.destination.index === result.source.index) return;

        const { startIndex, endIndex } = reorder(addonsSettingsOptions, result.source.index, result.destination.index);
        addonsSettingsOptions[startIndex].onMove(endIndex);
    };

    const categoryOptions: CategoryOptions = addonsSettingsSelect.options.sort((a: CategoryOption, b: CategoryOption) => a.label.localeCompare(b.label));

    const onCategorySelect = (value: string) => {
        addonsSettingsSelect.onSelect({ value });
    }

    return (
        <ModalDialog onCloseRequest={onCloseRequest} className={styles['customize-addons-container']} title={'Customize Addons'}>
            <Chips className={styles['options-container']} options={categoryOptions} selected={addonsSettingsSelect.selected[0]} onSelect={onCategorySelect} />
            <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId={'droppable'}>
                    {(provided: DroppableProvided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps}>
                            {addonsSettingsOptions.map(({ icon, label, visibility, onChangeVisibility }: AddonOptions, index: number) => (
                                <Draggable key={index} draggableId={`${index}`} index={index}>
                                    {(provided: DraggableProvided, snapshot: DraggableStateSnapshot) => (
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
                                                <Icon className={classNames(styles['dots-icon'], styles['last'])} name={'more-vertical'} />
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
    )
};

export default CustomizeAddonsPopup;