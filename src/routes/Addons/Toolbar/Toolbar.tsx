// Copyright (C) 2017-2026 Smart code 203358507

import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button, MultiselectMenu, SegmentedControl, TextInput } from 'stremio/components';
import type useSelectableInputs from '../useSelectableInputs';
import styles from './Toolbar.less';

type Props = {
    inputs: ReturnType<typeof useSelectableInputs>,
    portrait: boolean,
    isLocked: boolean,
    search: string,
    searchRef: React.RefObject<HTMLInputElement>,
    onSearch: (query: string) => void,
    onClear: () => void,
    onSubmit?: () => void,
    onAdd: (event: React.MouseEvent<HTMLDivElement>) => void,
};

const Toolbar = ({ inputs, portrait, isLocked, search, searchRef, onSearch, onClear, onSubmit, onAdd }: Props) => {
    const { t } = useTranslation();
    const onCatalogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
        const index = tabs.indexOf(event.target as HTMLElement);
        if (index < 0) return;
        event.preventDefault();
        const step = event.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(index + step + tabs.length) % tabs.length];
        next.focus({ preventScroll: true });
        next.click();
    };
    const catalog = (
        <div className={styles['catalog']} onKeyDown={onCatalogKeyDown}>
            <SegmentedControl
                {...inputs.catalog}
                ariaLabel={t('CATALOG')}
                stretch={portrait}
                size={portrait ? 'large' : 'medium'}
            />
        </div>
    );
    const type = <MultiselectMenu className={styles['select-input']} portal {...inputs.type} />;
    const field = (
        <label className={styles['search-field']}>
            <Icon className={styles['search-icon']} name={'search'} />
            <TextInput
                ref={searchRef}
                aria-label={t('ADDON_SEARCH')}
                placeholder={t('ADDON_SEARCH')}
                value={search}
                onChange={(event) => onSearch(event.currentTarget.value)}
                onSubmit={onSubmit}
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && search) {
                        event.preventDefault();
                        event.stopPropagation();
                        onClear();
                    }
                }}
            />
            {search &&
                <Button
                    className={styles['clear']}
                    aria-label={t('CLEAR')}
                    role={'button'}
                    activateOnSpace
                    onClick={onClear}
                >
                    <Icon className={styles['icon']} name={'close'} />
                </Button>
            }
        </label>
    );
    const add = (
        <Button
            className={styles['add']}
            role={'button'}
            aria-haspopup={'dialog'}
            activateOnSpace
            disabled={isLocked}
            aria-disabled={isLocked}
            tabIndex={isLocked ? undefined : 0}
            data-gamepad-skip={isLocked || undefined}
            onClick={isLocked ? undefined : onAdd}
        >
            <Icon className={styles['icon']} name={'add'} />
            {t('ADD_ADDON')}
        </Button>
    );

    return (
        <div className={styles['toolbar']}>
            <h1>{t('ADDONS')}</h1>
            {portrait ?
                <>{add}<div className={styles['filters']}>{field}{type}</div>{catalog}</>
                :
                <>{catalog}<div className={styles['spacer']} />{type}{field}{add}</>
            }
        </div>
    );
};

export default Toolbar;
