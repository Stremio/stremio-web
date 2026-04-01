import { ChangeEvent, useCallback, useMemo, useRef, useState, KeyboardEvent } from 'react';
import type { RawSubtitle } from './types';

const STRIP_HTML_RE = /<[^>]*>/g;

const useSubtitleSearch = (subtitles: RawSubtitle[]) => {
    const [search, setSearch] = useState('');
    const [matchIndex, setMatchIndex] = useState(0);
    const [scrollVersion, setScrollVersion] = useState(0);
    const prevSearchRef = useRef('');

    const searchLower = useMemo(() => search.toLowerCase(), [search]);

    const matchIndices = useMemo(() => {
        if (!searchLower) return [];
        const indices: number[] = [];
        subtitles?.forEach((line, i) => {
            if (line.text.replace(STRIP_HTML_RE, '').toLowerCase().includes(searchLower)) {
                indices.push(i);
            }
        });
        return indices;
    }, [subtitles, searchLower]);

    const matchSet = useMemo(() => new Set(matchIndices), [matchIndices]);

    const currentMatchIdx = useMemo(() => {
        return matchIndices.length > 0 ? matchIndices[matchIndex % matchIndices.length] : -1;
    }, [matchIndices, matchIndex]);

    const handleSearchChange = useCallback(({ target: { value } }: ChangeEvent<HTMLInputElement>) => {
        setSearch(value);
        setMatchIndex(0);
        if (value.toLowerCase() !== prevSearchRef.current) {
            prevSearchRef.current = value.toLowerCase();
            setScrollVersion((v) => v + 1);
        }
    }, []);

    const handleSearchKeyDown = useCallback(({ key, preventDefault }: KeyboardEvent<HTMLInputElement>) => {
        if (key === 'Enter' && matchIndices.length > 0) {
            preventDefault();
            setMatchIndex((prev) => (prev + 1) % matchIndices.length);
            setScrollVersion((v) => v + 1);
        }
    }, [matchIndices.length]);

    return {
        search,
        matchIndex,
        matchIndices,
        matchSet,
        currentMatchIdx,
        scrollVersion,
        handleSearchChange,
        handleSearchKeyDown,
    };
};

export default useSubtitleSearch;
