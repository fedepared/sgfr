import { useState, useEffect, useCallback, useTransition } from 'react';
import axios from 'axios';
import apiClient from '../services/api.service';

export interface UseFetchReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

export function useFetch<T>(url: string): UseFetchReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(url));
  const [error, setError] = useState<Error | null>(null);
  const [, startTransition] = useTransition();

  const executeFetch = useCallback(
    async (signal?: AbortSignal) => {
      startTransition(() => {
        setLoading(true);
        setError(null);
      });

      try {
        const response = await apiClient.get<T>(url, { signal });

        startTransition(() => {
          setData(response.data);
        });
      } catch (err: unknown) {
        if (axios.isCancel(err) || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        const parsedError = err instanceof Error ? err : new Error('Error al consultar el servicio');
        startTransition(() => {
          setError(parsedError);
        });
      } finally {
        startTransition(() => {
          setLoading(false);
        });
      }
    },
    [url]
  );

  useEffect(() => {
    if (!url) {
      return;
    }

    const abortController = new AbortController();
    void executeFetch(abortController.signal);

    return () => {
      abortController.abort();
    };
  }, [url, executeFetch]);

  const refetch = useCallback(async () => {
    await executeFetch();
  }, [executeFetch]);

  return { data, loading, error, refetch, setData };
}
