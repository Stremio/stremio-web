// Copyright (C) 2017-2024 Smart code 203358507

import React from 'react';
import { useContentSettings } from 'stremio/common';
import { Chips, SortableList } from 'stremio/components';
import ModalDialog from 'stremio/components/ModalDialog';
import styles from './CustomizeContentModal.less';

type Props = {
    ctx: Ctx;
    onCloseRequest: () => void;
};

const CustomizeContentModal = ({ ctx, onCloseRequest }: Props) => {
    const { categories, settings, updatePosition, updateVisibility, updateTitle } = useContentSettings({
        contentSettings: ctx.contentSettings,
        variant: 'ctx',
    });

    return (
        <ModalDialog className={styles['customize-content-container']} title={'Customize Content'} onCloseRequest={onCloseRequest}>
            <Chips {...categories} type={'category'} scrollable={false} />
            <SortableList
                items={settings}
                onPositionChanged={updatePosition}
                onActiveChanged={updateVisibility}
                onLabelChanged={updateTitle}
            />
        </ModalDialog>
    );
};

export default CustomizeContentModal;
