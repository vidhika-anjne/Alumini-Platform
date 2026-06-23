import { useState, useEffect, useCallback, useRef } from 'react';
import { suggestionService, ConnectionSuggestion } from '../services/suggestionService';

export function useSuggestions(pageSize = 10) {
  const [suggestions, setSuggestions] = useState<ConnectionSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const pageRef = useRef(0);
  const hasMoreRef = useRef(true);
  const fetchingRef = useRef(false);

  const fetchSuggestions = useCallback(async (isInitial = false) => {
    if (fetchingRef.current || (!isInitial && !hasMoreRef.current)) return;
    
    fetchingRef.current = true;
    if (isInitial) {
      setIsLoading(true);
      pageRef.current = 0;
      hasMoreRef.current = true;
    }
    setError(null);

    try {
      const data = await suggestionService.getSuggestions(pageRef.current, pageSize);
      if (data.length < pageSize) {
        hasMoreRef.current = false;
      }
      
      setSuggestions(prev => {
        if (isInitial) return data;
        // Avoid duplicate userIds
        const existingIds = new Set(prev.map(s => s.userId));
        const filteredNew = data.filter(s => !existingIds.has(s.userId));
        return [...prev, ...filteredNew];
      });
      
      pageRef.current += 1;
    } catch (err: any) {
      console.error('Error fetching suggestions:', err);
      setError(err?.message || 'Failed to load recommendations');
    } finally {
      setIsLoading(false);
      fetchingRef.current = false;
    }
  }, [pageSize]);

  // Initial fetch
  useEffect(() => {
    fetchSuggestions(true);
  }, [fetchSuggestions]);

  // Remove a suggestion optimistically and fetch more if the queue is running low
  const removeSuggestion = useCallback((userId: string) => {
    setSuggestions(prev => {
      const updated = prev.filter(s => s.userId !== userId);
      // If we have few items left, trigger loading the next page in background
      if (updated.length < 5 && hasMoreRef.current && !fetchingRef.current) {
        fetchSuggestions(false);
      }
      return updated;
    });
  }, [fetchSuggestions]);

  const handleConnect = useCallback(async (userId: string) => {
    // Optimistic Update
    removeSuggestion(userId);
    try {
      await suggestionService.connect(userId);
    } catch (err) {
      console.error(`Failed to send connection request to ${userId}`, err);
      // Optional: Add rollback or message state if needed.
    }
  }, [removeSuggestion]);

  const handleDismiss = useCallback(async (userId: string) => {
    // Optimistic Update
    removeSuggestion(userId);
    try {
      await suggestionService.dismiss(userId);
    } catch (err) {
      console.error(`Failed to dismiss recommendation for ${userId}`, err);
    }
  }, [removeSuggestion]);

  return {
    suggestions,
    isLoading,
    error,
    handleConnect,
    handleDismiss,
    refresh: () => fetchSuggestions(true)
  };
}
