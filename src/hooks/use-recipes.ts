import { useCallback, useEffect, useState } from "react";
import { RECIPES, type Recipe } from "@/data/recipes";

const STORAGE_KEY = "tayebat:custom-recipes";

function loadCustomRecipes(): Recipe[] {
  try {
    if (typeof window === "undefined") return [];

    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const builtInIds = new Set(RECIPES.map((recipe) => recipe.id));

    return (parsed as Recipe[]).filter(
      (recipe) =>
        recipe &&
        typeof recipe.id === "string" &&
        !builtInIds.has(recipe.id),
    );
  } catch {
    return [];
  }
}

function saveCustomRecipes(recipes: Recipe[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch {
    // Ignore storage errors.
  }
}

export function useRecipes() {
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setCustomRecipes(loadCustomRecipes());
    setIsLoaded(true);
  }, []);

  const recipes = [...RECIPES, ...customRecipes];

  const addRecipe = useCallback((recipe: Recipe) => {
    setCustomRecipes((current) => {
      const exists = RECIPES.some((item) => item.id === recipe.id) ||
        current.some((item) => item.id === recipe.id);

      if (exists) return current;

      const updated = [...current, recipe];
      saveCustomRecipes(updated);
      return updated;
    });
  }, []);

  const updateRecipe = useCallback((recipe: Recipe) => {
    setCustomRecipes((current) => {
      const exists = current.some((item) => item.id === recipe.id);
      if (!exists) return current;

      const updated = current.map((item) =>
        item.id === recipe.id ? recipe : item,
      );

      saveCustomRecipes(updated);
      return updated;
    });
  }, []);

  const deleteRecipe = useCallback((id: string) => {
    setCustomRecipes((current) => {
      const updated = current.filter((item) => item.id !== id);
      saveCustomRecipes(updated);
      return updated;
    });
  }, []);

  return {
    recipes,
    isLoaded,
    addRecipe,
    updateRecipe,
    deleteRecipe,
  };
}
