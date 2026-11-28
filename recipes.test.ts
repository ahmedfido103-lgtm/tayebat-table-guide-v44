import { describe, expect, it } from "vitest";
import { FOODS_BY_ID } from "@/data/foods";
import {
  RECIPES,
  filterRecipes,
  recipeFoodIds,
  toggleFavorite,
} from "@/data/recipes";

describe("قسم الوصفات", () => {
  it("ships the 10 current recipes", () => {
    expect(RECIPES).toHaveLength(10);
  });

  it("splits recipes by meal type: 3 breakfast, 3 lunch, 2 dinner, 2 snacks", () => {
    expect(filterRecipes("breakfast")).toHaveLength(3);
    expect(filterRecipes("lunch")).toHaveLength(3);
    expect(filterRecipes("dinner")).toHaveLength(2);
    expect(filterRecipes("snack")).toHaveLength(2);
  });

  it("favorites filter shows only saved recipes", () => {
    expect(filterRecipes("favorites", ["popcorn"]).map((r) => r.id)).toEqual([
      "popcorn",
    ]);
    expect(filterRecipes("favorites", [])).toHaveLength(0);
  });

  it("toggling a favorite adds then removes it", () => {
    const once = toggleFavorite([], "rice-meat");
    expect(once).toEqual(["rice-meat"]);
    expect(toggleFavorite(once, "rice-meat")).toEqual([]);
  });

  it("no recipe links to a forbidden food", () => {
    for (const recipe of RECIPES) {
      for (const id of recipeFoodIds(recipe)) {
        expect(
          FOODS_BY_ID[id]?.status,
          `${recipe.id} -> ${id}`,
        ).not.toBe("forbidden");
      }
    }
  });

  it("uses natural butter instead of fresh cream (قشطة) in every recipe", () => {
    const toast = RECIPES.find((recipe) => recipe.id === "toast-jam");
    expect(
      toast?.ingredients.some((ingredient) =>
        ingredient.foodIds?.includes("butter"),
      ),
    ).toBe(true);

    for (const recipe of RECIPES) {
      const texts = [
        recipe.title,
        ...recipe.ingredients.map((ingredient) => ingredient.text),
        ...recipe.steps,
      ];

      expect(texts.some((text) => text.includes("قشطة"))).toBe(false);
    }
  });

  it("every recipe has a photo", () => {
    expect(RECIPES.filter((recipe) => !recipe.image).map((r) => r.id)).toEqual(
      [],
    );
  });

  it("nuts recipe uses almonds and walnuts", () => {
    const nuts = RECIPES.find((recipe) => recipe.id === "nuts-mix");

    expect(nuts).toBeDefined();
    expect(recipeFoodIds(nuts!)).toEqual(["almond", "walnut"]);
    expect(nuts?.image).toBe("/recipe-nuts.PNG");
  });
});
