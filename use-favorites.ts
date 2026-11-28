import { useCallback, useEffect, useState } from "react";
import { toggleFavorite } from "@/data/recipes";

const KEY = "tayebat:favorite-recipes";

export function useFavoriteRecipes() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setFavorites(JSON.parse(raw) as string[]);
    } catch {
      // ignore unreadable storage
    }
  }, []);

  const toggle = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = toggleFavorite(prev, id);
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // storage unavailable
      }
      return next;
    });
  }, []);

  return { favorites, toggle };
}
