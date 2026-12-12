import { useState, useCallback, useEffect, type SyntheticEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { SortOrder } from '../components/SortableHeader';

export function useFilteredList(
  filterKey = 'filter',
  defaultSort = '',
  defaultOrder: SortOrder = 'ASC'
) {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Number(searchParams.get('page')) || 1;
  const appliedSearch = searchParams.get('search') || '';
  const appliedFilter = searchParams.get(filterKey) || '';
  const appliedSort = searchParams.get('sort') || defaultSort;
  const appliedOrder = (searchParams.get('order') as SortOrder) || defaultOrder;

  const [searchInput, setSearchInput] = useState(appliedSearch);

  useEffect(() => {
    setSearchInput(appliedSearch);
  }, [appliedSearch]);

  const updateUrlParams = useCallback(
    (
      page: number,
      search: string,
      filter: string,
      sort = appliedSort,
      order: SortOrder = appliedOrder
    ) => {
      const params: Record<string, string> = {};
      if (page > 1) params.page = String(page);
      if (search.trim()) params.search = search.trim();
      if (filter) params[filterKey] = filter;
      if (sort && sort !== defaultSort) params.sort = sort;
      if (order && order !== defaultOrder) params.order = order;
      setSearchParams(params);
    },
    [filterKey, defaultSort, defaultOrder, appliedSort, appliedOrder, setSearchParams]
  );

  const handleSearchSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    updateUrlParams(1, searchInput, appliedFilter);
  };

  const handleFilterChange = (newFilter: string) => {
    updateUrlParams(1, appliedSearch, newFilter);
  };

  const handleSort = (field: string) => {
    const nextOrder: SortOrder = appliedSort === field && appliedOrder === 'ASC' ? 'DESC' : 'ASC';
    updateUrlParams(1, appliedSearch, appliedFilter, field, nextOrder);
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return {
    currentPage,
    appliedSearch,
    appliedFilter,
    appliedSort,
    appliedOrder,
    searchInput,
    setSearchInput,
    updateUrlParams,
    handleSearchSubmit,
    handleFilterChange,
    handleSort,
    handleReset,
  };
}
