// Copyright (C) 2017-2026 Smart code 203358507

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import SidePanel from 'stremio/components/SidePanel';
import Button from 'stremio/components/Button';
import TextInput from 'stremio/components/TextInput';
import CatalogGroups from './CatalogGroups';
import CatalogTray from './CatalogTray';
import CatalogsEmpty from './CatalogsEmpty';
import { MAX_CATALOGS, type Nudge } from './useBoardSpotlight';
import useInitialFocus from './useInitialFocus';
import styles from './CatalogPicker.less';

type Props = {
    catalogs: BoardCatalog[],
    empty: boolean,
    picks: BoardCatalog[],
    isDefault: boolean,
    nudge: Nudge | null,
    onToggle: (catalog: BoardCatalog) => void,
    onRemove: (catalog: BoardCatalog) => void,
    onReset: () => void,
    onClose: () => void,
};

const CatalogPicker = ({ catalogs, empty, picks, isDefault, nudge, onToggle, onRemove, onReset, onClose }: Props) => {
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const pickerRef = useInitialFocus(true, catalogs.length > 0);

    return (
        <SidePanel title={t('SETTINGS_SPOTLIGHT_CATALOGS_TITLE')} onCloseRequest={onClose}>
            {
                empty ?
                    <CatalogsEmpty />
                    :
                    <div ref={pickerRef} className={styles['picker']}>
                        <div className={styles['header']}>
                            <p className={styles['description']}>{t('SETTINGS_SPOTLIGHT_CATALOGS_DESCRIPTION')}</p>
                            <div className={styles['controls']}>
                                <label className={styles['search']}>
                                    <Icon className={styles['icon']} name={'search'} />
                                    <TextInput
                                        className={styles['input']}
                                        type={'search'}
                                        value={query}
                                        placeholder={t('SETTINGS_SPOTLIGHT_SEARCH')}
                                        aria-label={t('SETTINGS_SPOTLIGHT_SEARCH')}
                                        onChange={(event) => setQuery(event.target.value)}
                                    />
                                </label>
                                <Button
                                    className={styles['reset']}
                                    role={'button'}
                                    disabled={isDefault}
                                    aria-disabled={isDefault}
                                    tabIndex={isDefault ? undefined : 0}
                                    activateOnSpace
                                    onClick={isDefault ? undefined : onReset}
                                >
                                    {t('SETTINGS_SPOTLIGHT_USE_DEFAULT')}
                                </Button>
                            </div>
                            <CatalogTray picks={picks} nudge={nudge} onRemove={onRemove} />
                        </div>
                        <CatalogGroups
                            className={styles['body']}
                            catalogs={catalogs}
                            query={query}
                            full={picks.length >= MAX_CATALOGS}
                            onToggle={onToggle}
                        />
                    </div>
            }
        </SidePanel>
    );
};

export default CatalogPicker;
