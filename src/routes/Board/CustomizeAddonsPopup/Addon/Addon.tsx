// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react'
import { PanInfo, Reorder, useMotionValue } from 'framer-motion';
import { Checkbox } from 'stremio/common';
import { useRaisedShadow } from '../useRaisedShadow';
import styles from './Addon.less';
import Icon from '@stremio/stremio-icons/react';

type Props = {
    addon: AddonOptions,
    onDragStart: () => void,
    onDragEnd: () => void,
    onDrag: (ev: Event, info: PanInfo) => void,
    dragControls: any,
};

const whileDrag = {
    backgroundColor: 'rgba(218, 209, 255, 0.2)',
    cursor: '-webkit-grabbing',
};
const whileHover = {
    backgroundColor: 'rgba(218, 209, 255, 0.2)',
    cursor: '-webkit-grab',
};

const Addon = ({ addon, onDragStart, onDragEnd, dragControls, onDrag }: Props) => {
    const y = useMotionValue(0);
    const boxShadow = useRaisedShadow(y);

    return (
        <Reorder.Item style={{ y, boxShadow }} whileDrag={whileDrag} whileHover={whileHover} as={'div'} value={addon} id={addon.label} className={styles['addon-container']} onDrag={onDrag} onDragStart={onDragStart} onDragEnd={onDragEnd} dragControls={dragControls}> 
        {/* ref={itemRef} */}
            <div className={styles['option-container']}>
                {/* <Icon className={styles['drag-icon']} name={'drag-drop'} /> */}
                {
                    addon.icon ?
                        <img src={addon.icon} className={styles['addon-image']} />
                        :
                        <Icon className={styles['addon-icon']} name={'addons'} />
                 }
                <div className={styles['label']}>
                    { addon.label }
                </div>
            </div>
            <Checkbox className={styles['option-checkbox']} checked={addon.visibility} onClick={addon.onChangeVisibility} />
        </Reorder.Item>
    );
};

export default Addon;