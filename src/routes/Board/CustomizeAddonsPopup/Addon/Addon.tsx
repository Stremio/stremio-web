// Copyright (C) 2017-2024 Smart code 203358507

import React, { useRef } from 'react'
import { Reorder, useMotionValue } from 'framer-motion';
import { Checkbox } from 'stremio/common';
import { useRaisedShadow } from '../useRaisedShadow';
import styles from './Addon.less';
import Icon from '@stremio/stremio-icons/react';
import useHandleReorderScroll from '../useHandleReorderScroll';

type Props = {
    addon: AddonOptions,
    scrollerRef: any
};

const whileDrag = {
    backgroundColor: 'rgba(218, 209, 255, 0.2)',
    cursor: '-webkit-grabbing',
    opacity: '1'
};
const whileHover = {
    backgroundColor: 'rgba(218, 209, 255, 0.2)',
    cursor: '-webkit-grab',
    opacity: '1'
};

const Addon = ({ addon, scrollerRef }: Props) => {
    const y = useMotionValue(0);
    const boxShadow = useRaisedShadow(y);
    const itemRef = useRef<HTMLDivElement>(null);
    const { handleDrag } = useHandleReorderScroll(scrollerRef, itemRef);

    return (
        <Reorder.Item whileDrag={whileDrag} whileHover={whileHover} as={'div'} value={addon} id={addon.label} className={styles['addon-container']} style={{ boxShadow, y }} onDrag={handleDrag} ref={itemRef}>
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