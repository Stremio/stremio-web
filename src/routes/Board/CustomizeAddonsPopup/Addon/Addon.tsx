// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react'
import { Reorder, useMotionValue } from 'framer-motion';
import { Checkbox } from 'stremio/common';
import { useRaisedShadow } from '../useRaisedShadow';
import styles from './Addon.less';
import Icon from '@stremio/stremio-icons/react';

type Props = {
    addon: AddonOptions,
};

const whileDrag = {
    backgroundColor: 'rgba(218, 209, 255, 0.2)',
    cursor: '-webkit-grab',
    opacity: '1'
};

const Addon = ({ addon }: Props) => {
    const y = useMotionValue(0);
    const boxShadow = useRaisedShadow(y);

    return (
        <Reorder.Item whileDrag={whileDrag} whileHover={whileDrag} as={'div'} value={addon} id={addon.label} className={styles['addon-container']} style={{ boxShadow, y }}>
            <div className={styles['option-container']}>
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