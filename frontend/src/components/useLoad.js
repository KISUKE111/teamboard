import { useCallback, useEffect, useState } from 'react';

// Loads data for a page and remembers the result or the error.
// It loads again when a value in "dependencies" changes, or when we call reload().
export default function useLoad(loadData, dependencies) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setData(await loadData());
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  }, dependencies);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
}
