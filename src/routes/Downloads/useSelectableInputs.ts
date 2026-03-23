import { useState, useMemo, useCallback, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import useDownloads from './useDownloads';

const mapSelectableInputs = (t: (value: string) => string, handleSelect: (value: string) => void, selected: string) => {
    const chipsProps = {
        options: [
            { value: 'all', label: t('ALL') },
            { value: 'running', label: t('DOWNLOADS_IN_PROGRESS') },
            { value: 'finished', label: t('DOWNLOADED') },
        ],
        selected,
        onSelect: handleSelect,
    };

    return chipsProps;
};

const useSelectableInputs = () => {
    const { t } = useTranslation();
    const { downloads } = useDownloads();
    const [selected, setSelected] = useState('all');
    const [search, setSearch] = useState('');

    const handleSelect = useCallback((value: string) => {
        setSelected(value);
    }, []);

    const searchInputOnChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setSearch(event.currentTarget.value);
    }, []);

    const sortChips = useMemo(() => {
        return mapSelectableInputs(t, handleSelect, selected);
    }, [selected]);

    const sortSearch = useMemo(() => ({
        title: t('SEARCH_DOWNLOADS'),
        onChange: searchInputOnChange,
        value: search,
    }), [search]);

    const filteredDownloads: DownloadInfo[] = useMemo(() => {
        const lowerCaseSearch = search.toLowerCase().trim();
        if (lowerCaseSearch.length) {
            return downloads.filter((download) => {
                let name = download.fileName;
                try { name = decodeURIComponent(name); } catch { /* use raw */ }
                return name.toLowerCase().includes(lowerCaseSearch);
            });
        } else {
            return downloads.filter((download) => {
                const running = download.status === 'running' || download.status === 'paused';
                const finished = download.status === 'finished';

                if (selected === 'all') {
                    return true;
                }
                return selected === 'running' ? running : finished;
            });
        }
    }, [downloads, search, selected]);

    return {
        sortChips,
        sortSearch,
        filteredDownloads,
    };
};

export default useSelectableInputs;
