// Copyright (C) 2017-2026 Smart code 203358507

import React, { useCallback } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import classnames from 'classnames';
import Icon from '@stremio/stremio-icons/react';
import TextInput from 'stremio/components/TextInput';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { Link } from 'react-router-dom';
import toPath from 'stremio/router/toPath';
import useNavbarSearch from 'stremio/common/useNavbarSearch';
import styles from './FloatingNavBar.less';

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
                    onClick={openHistory}
                />
                <div className={styles['search-button']} onClick={onClear} title={t('CLEAR')}>
                    <Icon className={styles['search-button-icon']} name={'close'} />
                </div>
                <div className={styles['search-button']} onClick={onClose}>
                    <Icon className={styles['search-button-icon']} name={'chevron-back'} />
                </div>
            </div>
            {showDropdown && (
                <div className={styles['search-dropdown']}>
                    {hasHistory && (
                        <div className={styles['search-dropdown-section']}>
                            <div className={styles['search-dropdown-header']}>
                                <span className={styles['search-dropdown-title']}>{t('STREMIO_TV_SEARCH_HISTORY_TITLE')}</span>
                                <button className={styles['search-dropdown-clear']} onClick={searchHistory.clear}>
                                    {t('CLEAR_HISTORY')}
                                </button>
                            </div>
                            {searchHistory.items.slice(0, 8).map(({ query, deepLinks }, index) => (
                                <Link key={index} className={styles['search-dropdown-item']} to={toPath(deepLinks.search)} onClick={closeHistory}>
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
                                <Link key={index} className={styles['search-dropdown-item']} to={toPath(deepLinks.search)} onClick={closeHistory}>
                                    <Icon className={styles['search-dropdown-item-icon']} name={'search'} />
                                    <span className={styles['search-dropdown-item-label']}>{query}</span>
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
