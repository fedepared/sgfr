import { useState, useMemo, useEffect, useCallback } from 'react';
import { App } from 'antd';
import type { TablePaginationConfig } from 'antd/es/table';
import { env } from '../configs/env.config';
import type { PaginatedResponse, PaginationInfo } from '../interfaces';
import { useFetch } from './useFetch';

export interface UsePaginatedFetchOptions {
  endpoint: string;
  filters?: Record<string, string | undefined>;
  defaultPageSize?: number;
  errorMessage?: string;
}

export interface UsePaginatedFetchReturn<
  T,
  R extends PaginatedResponse<T> = PaginatedResponse<T>,
> {
  items: T[];
  pagination?: PaginationInfo;
  response: R | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  currentPage: number;
  pageSize: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  searchTerm: string;
  appliedSearch: string;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  handleSearch: () => void;
  resetSearch: () => void;
  handleTableChange: (newPagination: TablePaginationConfig) => void;
}

export function usePaginatedFetch<
  T,
  R extends PaginatedResponse<T> = PaginatedResponse<T>,
>({
  endpoint,
  filters,
  defaultPageSize = 10,
  errorMessage = 'Error al conectar con el servidor.',
}: UsePaginatedFetchOptions): UsePaginatedFetchReturn<T, R> {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [appliedSearch, setAppliedSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);

  const { message } = App.useApp();

  const serializedFilters = filters
    ? Object.entries(filters)
        .filter(([, value]) => Boolean(value))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => `${key}=${value}`)
        .join('&')
    : '';

  const requestUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(currentPage));
    params.set('limit', String(pageSize));

    if (appliedSearch.trim()) {
      params.set('search', appliedSearch.trim());
    }

    if (serializedFilters) {
      const extraParams = new URLSearchParams(serializedFilters);
      extraParams.forEach((value, key) => {
        params.set(key, value);
      });
    }

    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${env.API_BASE_URL}${normalizedEndpoint}?${params.toString()}`;
  }, [endpoint, currentPage, pageSize, appliedSearch, serializedFilters]);

  const { data, loading, error, refetch } = useFetch<R>(requestUrl);

  useEffect(() => {
    if (error) {
      message.error(error.message || errorMessage);
    }
  }, [error, message, errorMessage]);

  const handleSearch = useCallback(() => {
    setAppliedSearch(searchTerm);
    setCurrentPage(1);
  }, [searchTerm]);

  const resetSearch = useCallback(() => {
    setSearchTerm('');
    setAppliedSearch('');
    setCurrentPage(1);
  }, []);

  const handleTableChange = useCallback((newPagination: TablePaginationConfig) => {
    if (newPagination.current) {
      setCurrentPage(newPagination.current);
    }
    if (newPagination.pageSize) {
      setPageSize(newPagination.pageSize);
    }
  }, []);

  return {
    items: data?.data || [],
    pagination: data?.pagination,
    response: data,
    loading,
    error,
    refetch,
    currentPage,
    pageSize,
    setCurrentPage,
    searchTerm,
    appliedSearch,
    setSearchTerm,
    handleSearch,
    resetSearch,
    handleTableChange,
  };
}
