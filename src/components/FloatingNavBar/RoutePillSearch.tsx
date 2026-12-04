// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import classnames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import Button from 'stremio/components/Button';
import TextInput from 'stremio/components/TextInput';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';
import toPath from 'stremio/router/toPath';
import useNavbarSearch from 'stremio/common/useNavbarSearch';
import styles from './FloatingNavBar.less';

const highlightMatch = (label: string, query: string) => {
    const index = query.length > 0 ? label.toLowerCase().indexOf(query.toLowerCase()) : -1;
    if (index === -1) return label;

    return (
        <>
            {label.slice(0, index)}
            <mark className={styles['match']}>{label.slice(index, index + query.length)}</mark>
            {label.slice(index + query.length)}
        </>
    );
};

type Props = {
    query?: string;
    searching: boolean;
    containerRef: RefObject<HTMLElement>;
};

const RoutePillSearch = ({ query, searching, containerRef }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { inputRef, currentQuery, historyOpen, openHistory, closeHistory, searchHistory, localSearch, onChange, onPaste, onSubmit, onClear } = useNavbarSearch({ query, active: searching, containerRef });
    const onKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            closeHistory();
            navigate('/search');
        }
    }, [closeHistory, navigate]);
    const onClose = useCallback(() => {
        closeHistory();
        navigate('/');
    }, [closeHistory, navigate]);
    const hasHistory = searchHistory?.items?.length > 0;
    const hasSuggestions = localSearch?.items?.length > 0;
    const showDropdown = searching && historyOpen && (hasHistory || hasSuggestions);

    return (
        <>
            <div className={classnames(styles['search-layer'], { [styles['search-layer-visible']]: searching })}>
                <Button className={styles['search-button']} aria-label={t('BACK')} tabIndex={searching ? 0 : -1} onClick={onClose}>
                    <Icon className={styles['icon']} name={'chevron-back'} />
                </Button>
                <TextInput
                    ref={inputRef}
                    className={styles['search-input']}
                    type={'text'}
                    placeholder={t('SEARCH_OR_PASTE_LINK')}
                    aria-label={t('SEARCH_OR_PASTE_LINK')}
                    value={currentQuery}
                    tabIndex={searching ? 0 : -1}
                    onChange={onChange}
                    onPaste={onPaste}
                    onSubmit={onSubmit}
                    onKeyDown={onKeyDown}
                    onClick={openHistory}
                />
                <Button
                    className={classnames(styles['search-button'], { [styles['hidden']]: !currentQuery })}
                    aria-label={t('CLEAR')}
                    tabIndex={searching && currentQuery ? 0 : -1}
                    onClick={onClear}
                >
                    <Icon className={styles['icon']} name={'close'} />
                </Button>
            </div>
            {showDropdown && (
                <div className={styles['search-dropdown']}>
                    {hasHistory && (
                        <div className={styles['search-dropdown-section']}>
                            <div className={styles['search-dropdown-header']}>
                                <span className={styles['search-dropdown-title']}>{t('STREMIO_TV_SEARCH_HISTORY_TITLE')}</span>
                                <Button className={styles['search-dropdown-clear']} onClick={searchHistory.clear}>
                                    {t('CLEAR_HISTORY')}
                                </Button>
                            </div>
                            <div className={styles['search-history']}>
                                {searchHistory.items.slice(0, 8).map(({ query, deepLinks }, index) => (
                                    <Link key={index} className={styles['search-history-chip']} to={toPath(deepLinks.search)} onClick={closeHistory}>
                                        {query}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                    {hasSuggestions && (
                        <div className={styles['search-dropdown-section']}>
                            <div className={styles['search-dropdown-header']}>
                                <span className={styles['search-dropdown-title']}>{t('SEARCH_SUGGESTIONS')}</span>
                            </div>
                            {localSearch.items.map(({ query, deepLinks }, index) => (
                                <Link key={index} className={styles['search-dropdown-item']} to={toPath(deepLinks.search)} onClick={closeHistory}>
                                    <Icon className={styles['search-dropdown-item-icon']} name={'search'} />
                                    <span className={styles['search-dropdown-item-label']}>{highlightMatch(query, currentQuery.trim())}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default RoutePillSearch;
