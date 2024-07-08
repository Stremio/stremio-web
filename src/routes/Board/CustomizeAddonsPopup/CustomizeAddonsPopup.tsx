// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult, DraggableStateSnapshot, DraggableProvided, DroppableProvided, DraggingStyle, NotDraggingStyle } from '@hello-pangea/dnd';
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

const getItemStyle = (isDragging: boolean, draggableStyle: DraggingStyle | NotDraggingStyle | undefined) => ({
    backgroundColor:  isDragging ? 'rgba(218, 209, 255, 0.2)' : ' ',
    cursor: isDragging ? 'all-scroll' : 'pointer',
    ...draggableStyle
});

const getLabelStyle = (isDragging: boolean) => ({
    opacity: isDragging ? 1 : ' ',
});

const CustomizeAddonsPopup = ({ onCloseRequest }: Props) => {
    const [addonsSettingsSelect, addonsSettingsOptions] = useReorderCatalogs();

    const categoryOptions: CategoryOptions = addonsSettingsSelect.options.sort((a: CategoryOption, b: CategoryOption) => a.label.localeCompare(b.label));

    const onCategorySelect = (value: string) => {
        addonsSettingsSelect.onSelect({ value });
    }

    return (
        <ModalDialog onCloseRequest={onCloseRequest} className={styles['customize-addons-container']} title={'Customize Addons'}>
            <Chips className={styles['options-container']} options={categoryOptions} selected={addonsSettingsSelect.selected[0]} onSelect={onCategorySelect} />
            <DragDropContext onDragEnd={(result: DropResult) => addonsSettingsOptions[result.source.index].onMove(result?.destination?.index)}>
                <Droppable droppableId={'droppable'}>
                    {(provided: DroppableProvided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps}>
                            {addonsSettingsOptions.map((addon: AddonOptions, index: number) => (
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
                                                    addon.icon ?
                                                        <img src={addon.icon} className={styles['addon-image']} />
                                                        :
                                                        <Icon className={styles['addon-icon']} name={'addons'} />
                                                }
                                                <div className={styles['label']} style={getLabelStyle(snapshot.isDragging)}>
                                                    {addon.label}
                                                </div>
                                            </div>
                                            <Checkbox className={styles['option-checkbox']} checked={addon.visibility} onClick={addon.onChangeVisibility} />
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
    );
};

export default CustomizeAddonsPopup;
