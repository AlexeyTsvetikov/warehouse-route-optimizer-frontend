import { useEffect, useState } from 'react';
import { stockService } from '../services/stockService';
import { locationService } from '../services/locationService';
import { useFilteredList } from './useFilteredList';
import type { StockResponse } from '../types/product';
import type { LocationResponse } from '../types/location';

interface UseStocksListOptions {
  pageSize: number;
  defaultSortField?: string;
  defaultSortOrder?: 'ASC' | 'DESC';
}

export function useStocksList({
  pageSize,
  defaultSortField,
  defaultSortOrder,
}: UseStocksListOptions) {
  const filterState = useFilteredList('location', defaultSortField, defaultSortOrder);

  const { currentPage, appliedSearch, appliedFilter, appliedSort, appliedOrder, updateUrlParams } =
    filterState;

  const [stocks, setStocks] = useState<StockResponse[]>([]);
  const [locations, setLocations] = useState<LocationResponse[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    locationService
      .getAll(1, 100, 'code', 'ASC')
      .then((data) => setLocations(data.content))
      .catch(() => setLocations([]));
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const fetchStocks = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await stockService.getAll(
          currentPage,
          pageSize,
          appliedSearch,
          appliedFilter,
          appliedSort,
          appliedOrder
        );
        if (isCancelled) return;

        if (data.content.length === 0 && currentPage > 1 && data.page.totalPages > 0) {
          updateUrlParams(data.page.totalPages, appliedSearch, appliedFilter);
          return;
        }

        setStocks(data.content);
        setTotalPages(data.page.totalPages);
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить список запасов');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    void fetchStocks();

    return () => {
      isCancelled = true;
    };
  }, [
    currentPage,
    pageSize,
    appliedSearch,
    appliedFilter,
    appliedSort,
    appliedOrder,
    updateUrlParams,
  ]);

  const hasActiveFilters = Boolean(appliedSearch || appliedFilter);

  const handlePageChange = (page: number) => {
    updateUrlParams(page, appliedSearch, appliedFilter);
  };

  return {
    ...filterState,
    stocks,
    locations,
    totalPages,
    loading,
    error,
    hasActiveFilters,
    handlePageChange,
  };
}
