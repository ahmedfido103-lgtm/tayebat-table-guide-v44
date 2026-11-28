import { describe, expect, it } from "vitest";
import { FOODS_BY_ID, checkMeal, searchFoods } from "@/data/foods";

describe("نظام الطيبات - القواعد", () => {
  it("meal with eggs is not compatible", () => {
    const r = checkMeal(["rice-egyptian", "eggs"]);
    expect(r.compatible).toBe(false);
    expect(r.forbidden.map((f) => f.id)).toEqual(["eggs"]);
  });

  it("meal of rice, beef and potatoes is compatible", () => {
    expect(checkMeal(["rice-egyptian", "beef", "potato"]).compatible).toBe(true);
  });

  it("empty meal is not reported as compatible", () => {
    expect(checkMeal([]).compatible).toBe(false);
  });

  it("dates are a daily staple", () => {
    expect(FOODS_BY_ID["dates"]?.status).toBe("staple");
    expect(FOODS_BY_ID["dates"]?.frequency).toBe("daily");
  });

  it("red meat follows the alternate-day rule", () => {
    expect(FOODS_BY_ID["beef"]?.frequency).toBe("alternate");
  });

  it("pigeon is allowed weekly but chicken is forbidden", () => {
    expect(FOODS_BY_ID["pigeon"]?.frequency).toBe("weekly");
    expect(FOODS_BY_ID["chicken"]?.status).toBe("forbidden");
  });

  it("sea fish allowed weekly, farm fish forbidden", () => {
    expect(FOODS_BY_ID["sardine"]?.frequency).toBe("weekly");
    expect(FOODS_BY_ID["tilapia"]?.status).toBe("forbidden");
  });

  it("allowed fruits are 2-3 times weekly", () => {
    expect(FOODS_BY_ID["banana"]?.frequency).toBe("twiceWeekly");
  });

  it("search ignores hamza and finds by alias", () => {
    expect(searchFoods("الارز").map((f) => f.id)).toContain("rice-egyptian");
    expect(searchFoods("دجاج").map((f) => f.id)).toContain("chicken");
  });

  it("filter returns only the chosen status", () => {
    expect(searchFoods("", "forbidden").every((f) => f.status === "forbidden")).toBe(true);
  });
});
