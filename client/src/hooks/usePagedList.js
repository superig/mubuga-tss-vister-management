import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

/**
 * Small data-loading helper for paginated endpoints. Every page passes a stable
 * params object; changing any value refetches.
 */
export default function usePagedList(url, params, { enabled = true } = {}) {
  const [state, setState] = useState({ data: [], meta: null, loading: enabled, error: null });
  const key = useMemo(() => JSON.stringify(params), [params]);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const response = await api.get(url, { params: JSON.parse(key) });
      setState({ data: response.data.data, meta: response.data.meta || null, loading: false, error: null });
    } catch (error) {
      setState({ data: [], meta: null, loading: false, error });
    }
  }, [url, key, enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}
