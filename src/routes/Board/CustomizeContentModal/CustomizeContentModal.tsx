// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { Chips, ModalDialog, SortableList } from 'stremio/common';
import useContentSettings from './useContentSettings';
import styles from './CustomizeContentModal.less';

type Props = {
    ctx: Ctx;
    onCloseRequest: () => void;
};

const CustomizeContentModal = ({ ctx, onCloseRequest }: Props) => {
    const { categories, settings, updatePosition, updateVisibility } = useContentSettings(ctx);

    return (
        <ModalDialog className={styles['customize-content-container']} title={'Customize Content'} onCloseRequest={onCloseRequest}>
            <Chips {...categories} className={styles['categories']} childrenClassName={styles['category']} scenario={'category'} />
            <SortableList
                items={settings}
                onPositionChanged={updatePosition}
                onActiveChanged={updateVisibility}
            />
        </ModalDialog>
    );
};

export default CustomizeContentModal;
