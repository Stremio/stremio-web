import { useState, useMemo, useCallback, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

const mapSelectableInputs = (t: (value: string) => void, handleSelect: (value: string) => void, selected: string) => {
    const chipsProps = {
        options: [
            { value: 'all', label: t('ALL') },
            { value: 'running', label: t('IN_PROGRESS') },
            { value: 'finished', label: t('DOWNLOADED') },
        ],
        selected,
        onSelect: handleSelect,
    };

    return chipsProps;
};

const useSelectableInputs = (downloads: DownloadInfo[]) => {
    const { t } = useTranslation();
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
    }, [handleSelect, selected]);

    const sortSearch = useMemo(() => ({
        title: t('SEARCH_DOWNLOADS'),
        onChange: searchInputOnChange,
        value: search,
    }), [search]);

    const filteredDownloads = useMemo(() => {
        const lowerCaseSearch = search.toLowerCase().trim();
        return downloads.filter((download) => {
            const matchesSearch = download.fileName && download.fileName.toLowerCase().includes(lowerCaseSearch);
            const matchesStatus =
                selected === 'all' ||
                (selected === 'running' && (download.status === 'running' || download.status === 'paused')) ||
                (selected === 'finished' && download.status === 'finished');
            return matchesSearch && matchesStatus;
        });
    }, [downloads, search, selected]);

    return {
        sortChips,
        sortSearch,
        filteredDownloads,
    };
};

export default useSelectableInputs;
