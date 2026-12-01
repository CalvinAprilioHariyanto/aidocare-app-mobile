import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data when the screen comes into focus (so it's fresh after navigating back),
 * and exposes `refresh` for pull-to-refresh.
 */
export function useData<T>(loader: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  const run = useCallback(async (mode: 'focus' | 'refresh') => {
    if (mode === 'refresh') setRefreshing(true);
    try {
      const result = await loaderRef.current();
      setData(result);
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      run('focus');
    }, [run])
  );

  const refresh = useCallback(() => run('refresh'), [run]);

  return { data, setData, loading, refreshing, error, refresh };
}
