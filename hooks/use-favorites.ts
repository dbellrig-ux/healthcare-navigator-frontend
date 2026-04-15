/**
 * useFavorites hook
 * Manages saved/favorite providers with AsyncStorage persistence.
 */
import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const FAVORITES_KEY = "@healthcare_nav_favorites";

export interface FavoriteProvider {
  id: string;
  name: string;
  specialty?: string;
  phone: string;
  address?: string;
  npi?: string;
  savedAt: number;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteProvider[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load favorites on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(FAVORITES_KEY);
        if (stored) setFavorites(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to load favorites:", e);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (updated: FavoriteProvider[]) => {
    try {
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save favorites:", e);
    }
  }, []);

  const addFavorite = useCallback(
    (provider: Omit<FavoriteProvider, "savedAt">) => {
      setFavorites((prev) => {
        if (prev.some((f) => f.id === provider.id)) return prev;
        const updated = [...prev, { ...provider, savedAt: Date.now() }];
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const removeFavorite = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const updated = prev.filter((f) => f.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist]
  );

  const isFavorite = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (provider: Omit<FavoriteProvider, "savedAt">) => {
      if (isFavorite(provider.id)) {
        removeFavorite(provider.id);
      } else {
        addFavorite(provider);
      }
    },
    [isFavorite, addFavorite, removeFavorite]
  );

  return {
    favorites,
    loaded,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
  };
}
