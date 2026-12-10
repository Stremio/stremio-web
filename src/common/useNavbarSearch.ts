import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, KeyboardEvent, RefObject } from 'react';
import { useNavigate } from 'react-router';
import debounce from 'lodash.debounce';
import useRouteFocused from './useRouteFocused';
import usePlayUrl from './usePlayUrl';
import useSearchHistory from 'stremio/components/NavBar/HorizontalNavBar/SearchBar/useSearchHistory';
import useLocalSearch from 'stremio/components/NavBar/HorizontalNavBar/SearchBar/useLocalSearch';

type Props = {
    query?: string | null;
    active: boolean;
    containerRef: RefObject<HTMLElement>;
};

const useNavbarSearch = ({ query, active, containerRef }: Props) => {
    const navigate = useNavigate();
    const routeFocused = useRouteFocused();
    const searchHistory = useSearchHistory();
    const localSearch = useLocalSearch();
    const { handlePlayUrl } = usePlayUrl();
    const inputRef = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState({ query, active, value: query || '' });
    const [historyOpen, setHistoryOpen] = useState(active && !query);
    const sourceChanged = draft.query !== query || draft.active !== active;
    const currentQuery = sourceChanged ? query || '' : draft.value;
    if (sourceChanged) {
        setDraft({ query, active, value: currentQuery });
        if (draft.active !== active) setHistoryOpen(active && !query);
    }
    const openHistory = useCallback(() => setHistoryOpen(true), []);
    const closeHistory = useCallback(() => setHistoryOpen(false), []);
    const updateSuggestions = useMemo(() => debounce(localSearch.search, 250), [localSearch.search]);

    useEffect(() => {
        if (active) updateSuggestions(currentQuery);
        return () => updateSuggestions.cancel();
    }, [active, currentQuery, updateSuggestions]);

    useEffect(() => {
        if (active && routeFocused) inputRef.current?.focus();
    }, [active, routeFocused]);

    useEffect(() => {
        if (!historyOpen || !routeFocused) return;
        const onMouseDown = (event: MouseEvent) => {
            if (!containerRef.current?.contains(event.target as Node)) closeHistory();
        };
        document.addEventListener('mousedown', onMouseDown);
        return () => document.removeEventListener('mousedown', onMouseDown);
    }, [historyOpen, routeFocused, containerRef, closeHistory]);

    const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setDraft({ query, active, value: event.currentTarget.value });
        openHistory();
    }, [query, active, openHistory]);
    const onPaste = useCallback((event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData('text');
        if (text) handlePlayUrl(text);
    }, [handlePlayUrl]);
    const onSubmit = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
        event.preventDefault();
        const value = event.currentTarget.value.trim();
        if (!value) return;
        setDraft({ query, active, value });
        closeHistory();
        navigate(`/search?search=${encodeURIComponent(value)}`);
    }, [query, active, closeHistory, navigate]);
    const onClear = useCallback(() => {
        setDraft({ query, active, value: '' });
        inputRef.current?.focus();
        navigate('/search');
    }, [query, active, navigate]);

    return { inputRef, currentQuery, historyOpen, openHistory, closeHistory, searchHistory, localSearch, onChange, onPaste, onSubmit, onClear };
};

export default useNavbarSearch;
