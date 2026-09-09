// Copyright (C) 2017-2026 Smart code 203358507

import React, { memo, useRef, useEffect, useCallback, useMemo, useState } from 'react';
import classnames from 'classnames';
import debounce from 'lodash.debounce';
import { default as Icon } from '@stremio/stremio-icons/react';
import TextInput from 'stremio/components/TextInput';
import { useTranslation } from 'react-i18next';
import { default as usePlayUrl } from 'stremio/common/usePlayUrl';
import useSearchHistory from 'stremio/components/NavBar/HorizontalNavBar/SearchBar/useSearchHistory';
import useLocalSearch from 'stremio/components/NavBar/HorizontalNavBar/SearchBar/useLocalSearch';
import styles from './FloatingNavBar.less';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';
import { default as toPath } from 'stremio/router/toPath';

type Tab = {
    id: string;
    label: string;
    icon: string;
    to: string;
};

type Props = {
    tabs: Tab[];
    selected: string;
    query?: string;
};

const RoutePill = memo(({ tabs, selected, query }: Props) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const containerRef = useRef<HTMLElement>(null);
    const indicatorRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const initialRender = useRef(true);

    const searchHistory = useSearchHistory();
    const localSearch = useLocalSearch();
    const { handlePlayUrl } = usePlayUrl();

    const searching = selected === 'search';
    const [currentQuery, setCurrentQuery] = useState(query || '');
    const [previousRoute, setPreviousRoute] = useState({ query, searching });
    const [dropdownOpen, setDropdownOpen] = useState(searching && !query);

    if (previousRoute.query !== query || previousRoute.searching !== searching) {
        setPreviousRoute({ query, searching });
        setCurrentQuery(query || '');
    }

    useEffect(() => {
        const container = containerRef.current;
        const indicator = indicatorRef.current;
        if (!container || !indicator) return;

        if (searching) {
            indicator.style.opacity = '0';
            return;
        }

        const active = container.querySelector(`[data-tab-id="${selected}"]`) as HTMLElement | null;
        if (!active) {
            indicator.style.opacity = '0';
            return;
        }

        const containerRect = container.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();
        const left = activeRect.left - containerRect.left;
        const width = activeRect.width;

        indicator.style.left = `${left}px`;
        indicator.style.width = `${width}px`;
        indicator.style.opacity = '1';
        initialRender.current = false;
    }, [selected, searching]);

    useEffect(() => {
        if (searching && inputRef.current) {
            inputRef.current.focus();
        }
        if (!searching) {
            setDropdownOpen(false);
        }
    }, [searching]);

    useEffect(() => {
        const onMouseDown = (event: MouseEvent) => {
            if (
                dropdownOpen &&
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node) &&
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', onMouseDown);
        return () => document.removeEventListener('mousedown', onMouseDown);
    }, [dropdownOpen]);

    const { search } = localSearch;
    const updateLocalSearchDebounced = useMemo(() => debounce(search, 250), [search]);

    useEffect(() => {
        updateLocalSearchDebounced(currentQuery);
        return () => updateLocalSearchDebounced.cancel();
    }, [currentQuery, updateLocalSearchDebounced]);

    const onSearchClick = useCallback(() => {
        navigate('/search');
    }, []);

    const onChange = useCallback(() => {
        if (inputRef.current) {
            setCurrentQuery(inputRef.current.value);
            setDropdownOpen(true);
        }
    }, []);

    const onPaste = useCallback((event: React.ClipboardEvent<HTMLInputElement>) => {
        const pasted = event.clipboardData.getData('text');
        if (pasted) {
            handlePlayUrl(pasted);
        }
    }, [handlePlayUrl]);

    const onSubmit = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        const value = (event.target as HTMLInputElement).value.trim();
        if (value) {
            navigate(`/search?search=${encodeURIComponent(value)}`);
            setDropdownOpen(false);
        }
    }, []);

    const onKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape') {
            setDropdownOpen(false);
            navigate('/search');
        }
    }, []);

    const onClear = useCallback(() => {
        if (inputRef.current) {
            setCurrentQuery('');
            inputRef.current.focus();
            navigate('/search');
        }
    }, []);

    const onClose = useCallback(() => {
        setDropdownOpen(false);
        navigate('/');
    }, []);

    const onInputClick = useCallback(() => {
        setDropdownOpen(true);
    }, []);

    const onDropdownItemClick = useCallback(() => {
        setDropdownOpen(false);
    }, []);

    const hasHistory = searchHistory?.items?.length > 0;
    const hasSuggestions = localSearch?.items?.length > 0;
    const showDropdown = searching && dropdownOpen && (hasHistory || hasSuggestions);

    return (
        <nav ref={containerRef} className={classnames(styles['route-pill'], { [styles['route-pill-search']]: searching })}>
            <div ref={indicatorRef} className={styles['route-indicator']} />
            <div className={classnames(styles['tabs-layer'], { [styles['tabs-layer-hidden']]: searching })}>
                {tabs.map((tab) => (
                    <Link
                        key={tab.id}
                        to={tab.to}
                        data-tab-id={tab.id}
                        className={classnames(styles['route-tab'], {
                            [styles['route-tab-active']]: selected === tab.id,
                        })}
                    >
                        <Icon
                            className={styles['route-tab-icon']}
                            name={selected === tab.id ? tab.icon : `${tab.icon}-outline`}
                        />
                    </Link>
                ))}
                <div className={styles['route-tab']} onClick={onSearchClick}>
                    <Icon className={styles['route-tab-icon']} name={'search'} />
                </div>
            </div>
            <div className={classnames(styles['search-layer'], { [styles['search-layer-visible']]: searching })}>
                <Icon className={styles['search-field-icon']} name={'search'} />
                <TextInput
                    ref={inputRef}
                    className={styles['search-input']}
                    type={'text'}
                    placeholder={t('SEARCH_OR_PASTE_LINK')}
                    value={currentQuery}
                    tabIndex={searching ? 0 : -1}
                    onChange={onChange}
                    onPaste={onPaste}
                    onSubmit={onSubmit}
                    onKeyDown={onKeyDown}
                    onClick={onInputClick}
                />
                <div className={styles['search-button']} onClick={onClear} title={t('CLEAR')}>
                    <Icon className={styles['search-button-icon']} name={'close'} />
                </div>
                <div className={styles['search-button']} onClick={onClose}>
                    <Icon className={styles['search-button-icon']} name={'chevron-back'} />
                </div>
            </div>
            {showDropdown && (
                <div ref={dropdownRef} className={styles['search-dropdown']}>
                    {hasHistory && (
                        <div className={styles['search-dropdown-section']}>
                            <div className={styles['search-dropdown-header']}>
                                <span className={styles['search-dropdown-title']}>{t('STREMIO_TV_SEARCH_HISTORY_TITLE')}</span>
                                <button className={styles['search-dropdown-clear']} onClick={searchHistory.clear}>
                                    {t('CLEAR_HISTORY')}
                                </button>
                            </div>
                            {searchHistory.items.slice(0, 8).map(({ query, deepLinks }, index) => (
                                <Link key={index} className={styles['search-dropdown-item']} to={toPath(deepLinks.search)} onClick={onDropdownItemClick}>
                                    <Icon className={styles['search-dropdown-item-icon']} name={'time'} />
                                    <span className={styles['search-dropdown-item-label']}>{query}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                    {hasSuggestions && (
                        <div className={styles['search-dropdown-section']}>
                            <div className={styles['search-dropdown-header']}>
                                <span className={styles['search-dropdown-title']}>{t('SEARCH_SUGGESTIONS')}</span>
                            </div>
                            {localSearch.items.map(({ query, deepLinks }, index) => (
                                <Link key={index} className={styles['search-dropdown-item']} to={toPath(deepLinks.search)} onClick={onDropdownItemClick}>
                                    <Icon className={styles['search-dropdown-item-icon']} name={'search'} />
                                    <span className={styles['search-dropdown-item-label']}>{query}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
});

RoutePill.displayName = 'RoutePill';

export default RoutePill;
