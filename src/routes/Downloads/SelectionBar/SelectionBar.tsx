// Copyright (C) 2017-2026 Smart code 203358507

import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import ConfirmButton from 'stremio/components/ConfirmButton';
import { formatSize } from '../format';
import styles from './SelectionBar.less';

type Props = {
    count: number,
    size: number,
    onCancel: () => void,
    onRemove: () => void,
};

const SelectionBar = forwardRef<HTMLDivElement, Props>(({ count, size, onCancel, onRemove }, ref) => {
    const { t } = useTranslation();

    return (
        <div className={styles['selection-bar']}>
            <Button ref={ref} className={styles['cancel']} title={t('BUTTON_CANCEL')} onClick={onCancel}>
                <Icon className={styles['icon']} name={'close'} />
            </Button>
            <div className={styles['count']}>
                {t('DOWNLOADS_SELECTED', { count })}
                {count > 0 ? <span className={styles['size']}>{` · ${formatSize(size)}`}</span> : null}
            </div>
            <ConfirmButton className={styles['remove']} disabled={count === 0} confirm={t('DOWNLOADS_REMOVE_CONFIRM')} question={t('DOWNLOADS_REMOVE_SELECTED')} onConfirm={onRemove}>
                <Icon className={styles['icon']} name={'bin'} />
                {t('LIBRARY_REMOVE')}
            </ConfirmButton>
        </div>
    );
});

SelectionBar.displayName = 'SelectionBar';

export default SelectionBar;
