import { useEffect, useState } from 'react';
import { getUsage } from '../services/usageApi.js';

export default function useUsageData() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getUsage(controller.signal)
      .then(setRows)
      .catch((reason) => {
        if (reason.name !== 'AbortError') setError(reason.message || 'Unable to load usage data.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return { rows, loading, error };
}
