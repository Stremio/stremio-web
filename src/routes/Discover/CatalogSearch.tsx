// Copyright (C) 2017-2026 Smart code 203358507

import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { TextInput } from 'stremio/components';
import styles from './CatalogSearch.less';

type Props = {
    name: string,
    query: string,
    onSearch: (query: string) => void,
};

const CatalogSearch = ({ name, query, onSearch }: Props) => {
    const { t } = useTranslation();
    const input = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState({ query, value: query });
    const value = draft.query === query ? draft.value : query;
    if (draft.query !== query) {
        setDraft({ query, value: query });
    }

    const submit = (text: string) => {
        const nextQuery = text.trim();
        setDraft({ query, value: nextQuery });
        if (nextQuery !== query) onSearch(nextQuery);
    };

    return (
        <form
            className={styles['catalog-search']}
            role={'search'}
            aria-label={name}
            onSubmit={(event) => {
                event.preventDefault();
                submit(value);
            }}
        >
            <TextInput
                ref={input}
                className={styles['input']}
                type={'search'}
                aria-label={t('SEARCH')}
                placeholder={[t('SEARCH'), name].join(' · ')}
                value={value}
                onChange={({ currentTarget }) => {
                    const nextValue = currentTarget.value;
                    setDraft({ query, value: nextValue });
                    if (!nextValue && query) onSearch('');
                }}
            />
            {value && (
                <button
                    className={styles['button']}
                    type={'button'}
                    title={t('CLEAR')}
                    aria-label={t('CLEAR')}
                    onClick={() => {
                        submit('');
                        input.current?.focus();
                    }}
                >
                    <Icon name={'close'} />
                </button>
            )}
            <button className={styles['button']} type={'submit'} title={t('SEARCH')} aria-label={t('SEARCH')}>
                <Icon name={'search'} />
            </button>
        </form>
    );
};

export default CatalogSearch;
