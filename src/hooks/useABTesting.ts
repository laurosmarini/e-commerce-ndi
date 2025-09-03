import { useCallback } from 'react';

// A simple A/B testing hook that uses localStorage for persistence

const useABTesting = () => {
  const getVariant = useCallback((experimentId: string): 'A' | 'B' => {
    const storageKey = `ab-test-${experimentId}`;
    
    // Check if a variant is already stored
    const storedVariant = localStorage.getItem(storageKey);
    if (storedVariant === 'A' || storedVariant === 'B') {
      return storedVariant;
    }
    
    // If not, assign a random variant
    const newVariant = Math.random() < 0.5 ? 'A' : 'B';
    localStorage.setItem(storageKey, newVariant);
    
    return newVariant;
  }, []);

  return { getVariant };
};

export default useABTesting;
