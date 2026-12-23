// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Image } from 'stremio/components';
import styles from './EmptyState.less';

type Props = {
    installed: boolean,
    filtered: boolean,
    searching: boolean,
    error?: string | null,
    onRetry: () => void,
    onClear: () => void,
    onShowAll: () => void,
    onBrowse?: () => void,
};

const EmptyState = ({ installed, filtered, searching, error, onRetry, onClear, onShowAll, onBrowse }: Props) => {
    const { t } = useTranslation();
    const getMessage = () => {
        if (error) return {
            title: t('ADDON_UNAVAILABLE', { defaultValue: 'Addons are not available' }),
            label: t('TRY_AGAIN'),
            onClick: onRetry,
        };
        if (searching) return {
            title: t('SEARCH_NO_RESULTS'),
            label: t('ADDON_CLEAR_SEARCH', { defaultValue: 'Clear search' }),
            onClick: onClear,
        };
        if (filtered) return {
            title: t('NO_ADDONS_FOR_TYPE'),
            label: t('ADDON_SHOW_ALL_TYPES', { defaultValue: 'Show all types' }),
            onClick: onShowAll,
        };
        if (installed) return {
            title: t('NO_ADDONS'),
            label: t('ADDON_BROWSE_COMMUNITY', { defaultValue: 'Browse Community Addons' }),
            onClick: onBrowse,
        };
        return {
            title: t('ADDON_EMPTY_CATALOG', { defaultValue: 'No addons in this catalog' }),
            label: t('TRY_AGAIN'),
            onClick: onRetry,
        };
    };
    const { title, label, onClick } = getMessage();

    return (
        <div className={styles['empty']} role={'status'}>
            <Image className={styles['image']} src={require('/assets/images/empty.png')} alt={''} />
            <div className={styles['message']}>
                <h2>{title}</h2>
                {error && <p>{error}</p>}
                {onClick && <Button className={styles['button']} role={'button'} activateOnSpace onClick={onClick}>{label}</Button>}
            </div>
        </div>
    );
};

export default EmptyState;
