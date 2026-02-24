import { useState, useCallback, useRef } from 'react';
import { forcesApi } from '../api/forcesApi';

export const useForces = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef({});

  const fetchLevel = useCallback(async (parentId) => {
    if (cacheRef.current[parentId]) {
      return cacheRef.current[parentId];
    }
    setLoading(true);
    try {
      const data = await forcesApi.getForces(parentId);
      cacheRef.current[parentId] = data; // Save to cache
      return data;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { fetchLevel, loading, error };
};