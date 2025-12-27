'use client';

import { useState, useCallback, useRef } from 'react';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

export interface UseCacheReturn<T> {
  get: (key: string) => T | null;
  set: (key: string, data: T, ttl?: number) => void;
  invalidate: (key: string) => void;
  clear: () => void;
  isExpired: (key: string) => boolean;
}

const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes par défaut

/**
 * Hook personnalisé pour gérer le cache avec invalidation intelligente
 * @param defaultTTL - Durée de vie par défaut en millisecondes
 * @returns Objet contenant les fonctions de gestion du cache
 */
export function useCache<T>(defaultTTL: number = DEFAULT_TTL): UseCacheReturn<T> {
  const cacheRef = useRef<Map<string, CacheEntry<T>>>(new Map());

  const get = useCallback((key: string): T | null => {
    const entry = cacheRef.current.get(key);
    if (!entry) return null;

    // Vérifier si l'entrée a expiré
    if (Date.now() - entry.timestamp > entry.ttl) {
      cacheRef.current.delete(key);
      return null;
    }

    return entry.data;
  }, []);

  const set = useCallback((key: string, data: T, ttl: number = defaultTTL) => {
    cacheRef.current.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }, [defaultTTL]);

  const invalidate = useCallback((key: string) => {
    cacheRef.current.delete(key);
  }, []);

  const clear = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  const isExpired = useCallback((key: string): boolean => {
    const entry = cacheRef.current.get(key);
    if (!entry) return true;
    return Date.now() - entry.timestamp > entry.ttl;
  }, []);

  return {
    get,
    set,
    invalidate,
    clear,
    isExpired,
  };
}

