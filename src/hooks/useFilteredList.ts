import { useState, useCallback, useEffect, type SyntheticEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useFilteredList(filterKey = 'filter') {
    const [searchParams, setSearchParams] = useSearchParams();

    const currentPage = Number(searchParams.get('page')) || 1;
    const appliedSearch = searchParams.get('search') || '';
    const appliedFilter = searchParams.get(filterKey) || '';

    const [searchInput, setSearchInput] = useState(appliedSearch);

    useEffect(() => {
        setSearchInput(appliedSearch);
    }, [appliedSearch]);

    const updateUrlParams = useCallback(
        (page: number, search: string, filter: string) => {
            const params: Record<string, string> = {};
            if (page > 1) params.page = String(page);
            if (search.trim()) params.search = search.trim();
            if (filter) params[filterKey] = filter;
            setSearchParams(params);
        },
        [filterKey, setSearchParams]
    );

    const handleSearchSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        updateUrlParams(1, searchInput, appliedFilter);
    };

    const handleFilterChange = (newFilter: string) => {
        updateUrlParams(1, appliedSearch, newFilter);
    };

    const handleReset = () => {
        setSearchInput('');
        setSearchParams({});
    };

    return {
        currentPage,
        appliedSearch,
        appliedFilter,
        searchInput,
        setSearchInput,
        updateUrlParams,
        handleSearchSubmit,
        handleFilterChange,
        handleReset,
    };
}
