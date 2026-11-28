import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  ShoppingBasket,
  WandSparkles,
  Home,
  Save,
  CheckCircle2,
} from "lucide-react";
import {
  MEAL_TYPE_LABEL,
  type MealType,
  type RecipeIngredient,
  type Recipe,
} from "@/data/recipes";
import { cn } from "@/lib/utils";

type DayPlan = Partial<Record<MealType, string>>;
type PlannedMeals = Record<string, DayPlan>;

type PlannerSettings = {
  familySize: number;
  mealsPerDay: number;
  fastingDays: string[];
};

type ShoppingItem = {
  id: string;
  label: string;
  quantity?: number;
  minQuantity?: number;
  maxQuantity?: number;
  unit?: string;
  knownQuantity: boolean;
};

type ShoppingChecks = {
  purchased: string[];
  pantry: string[];
};

const DAYS = [
  "السبت",
  "الأحد",
  "الإثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
  "الجمعة",
];

const MEAL_TYPES: MealType[] = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
];

const STORAGE_KEY = "tayebat-weekly-meal-plan";
const SETTINGS_KEY = "tayebat-planner-settings";
const SHOPPING_KEY = "tayebat-shopping-checks";
const OPEN_KEY = "tayebat-planner-open";

const DEFAULT_SETTINGS: PlannerSettings = {
  familySize: 2,
  mealsPerDay: 3,
  fastingDays: [],
};

const DEFAULT_SHOPPING_CHECKS: ShoppingChecks = {
  purchased: [],
  pantry: [],
};

function getWeekKey() {
  const date = new Date();
  const day = date.getDay();
  date.setDate(date.getDate() - ((day + 1) % 7));
  return date.toISOString().slice(0, 10);
}

function loadPlan(): PlannedMeals {
  try {
    if (typeof window === "undefined") return {};
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as PlannedMeals) : {};
  } catch {
    return {};
  }
}

function loadSettings(): PlannerSettings {
  try {
    if (typeof window === "undefined") return DEFAULT_SETTINGS;

    const saved = localStorage.getItem(SETTINGS_KEY);
    if (!saved) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(saved) as Partial<PlannerSettings>;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      familySize: Math.min(
        20,
        Math.max(1, Number(parsed.familySize) || 1),
      ),
      mealsPerDay: [2, 3, 4].includes(Number(parsed.mealsPerDay))
        ? Number(parsed.mealsPerDay)
        : 3,
      fastingDays: Array.isArray(parsed.fastingDays)
        ? parsed.fastingDays
        : [],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadShoppingChecks(): ShoppingChecks {
  try {
    if (typeof window === "undefined") {
      return DEFAULT_SHOPPING_CHECKS;
    }

    const saved = localStorage.getItem(SHOPPING_KEY);
    if (!saved) return DEFAULT_SHOPPING_CHECKS;

    const parsed = JSON.parse(saved) as Partial<ShoppingChecks>;

    return {
      purchased: Array.isArray(parsed.purchased)
        ? parsed.purchased
        : [],
      pantry: Array.isArray(parsed.pantry) ? parsed.pantry : [],
    };
  } catch {
    return DEFAULT_SHOPPING_CHECKS;
  }
}

function loadPlannerOpen() {
  try {
    return (
      typeof window !== "undefined" &&
      localStorage.getItem(OPEN_KEY) === "true"
    );
  } catch {
    return false;
  }
}

function formatNumber(value: number) {
  return Number.isInteger(value)
    ? String(value)
    : value.toLocaleString("en-US", {
        maximumFractionDigits: 2,
      });
}

function formatQuantity(item: ShoppingItem) {
  if (
    item.minQuantity !== undefined &&
    item.maxQuantity !== undefined
  ) {
    return `${formatNumber(item.minQuantity)}–${formatNumber(
      item.maxQuantity,
    )} ${item.unit ?? ""}`.trim();
  }

  if (item.quantity !== undefined) {
    return `${formatNumber(item.quantity)} ${item.unit ?? ""}`.trim();
  }

  return "الكمية غير محددة";
}

function addIngredient(
  items: Map<string, ShoppingItem>,
  ingredient: RecipeIngredient,
  recipeId: string,
  index: number,
) {
  const canAggregate =
    Boolean(ingredient.shoppingKey) &&
    Boolean(ingredient.unit) &&
    ingredient.quantity !== undefined &&
    !ingredient.isAlternative;

  const id = canAggregate
    ? `${ingredient.shoppingKey}-${ingredient.unit}`
    : `${recipeId}-${index}-${ingredient.text}`;

  const existing = items.get(id);

  if (existing && canAggregate) {
    existing.quantity =
      (existing.quantity ?? 0) + (ingredient.quantity ?? 0);

    if (
      ingredient.minQuantity !== undefined &&
      ingredient.maxQuantity !== undefined
    ) {
      existing.minQuantity =
        (existing.minQuantity ?? 0) + ingredient.minQuantity;
      existing.maxQuantity =
        (existing.maxQuantity ?? 0) + ingredient.maxQuantity;
    }

    return;
  }

  items.set(id, {
    id,
    label: ingredient.text,
    ...(ingredient.quantity !== undefined
      ? { quantity: ingredient.quantity }
      : {}),
    ...(ingredient.minQuantity !== undefined
      ? { minQuantity: ingredient.minQuantity }
      : {}),
    ...(ingredient.maxQuantity !== undefined
      ? { maxQuantity: ingredient.maxQuantity }
      : {}),
    ...(ingredient.unit !== undefined
      ? { unit: ingredient.unit }
      : {}),
    knownQuantity:
      ingredient.quantity !== undefined ||
      (ingredient.minQuantity !== undefined &&
        ingredient.maxQuantity !== undefined),
  });
}

export function WeeklyMealPlanner({
  recipes,
}: {
  recipes: Recipe[];
}) {
  const [weekKey, setWeekKey] = useState(getWeekKey);
  const [plan, setPlan] = useState(loadPlan);
  const [settings, setSettings] = useState(loadSettings);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [shoppingChecks, setShoppingChecks] =
    useState(loadShoppingChecks);
  const [showPlanner, setShowPlanner] = useState(loadPlannerOpen);
  const [saveMessage, setSaveMessage] = useState("");

  const savePlan = (next: PlannedMeals) => {
    setPlan(next);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // تجاهل خطأ التخزين المحلي
    }
  };

  const saveSettings = (next: PlannerSettings) => {
    setSettings(next);

    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // تجاهل خطأ التخزين المحلي
    }
  };

  const saveShoppingChecks = (next: ShoppingChecks) => {
    setShoppingChecks(next);

    try {
      localStorage.setItem(SHOPPING_KEY, JSON.stringify(next));
    } catch {
      // تجاهل خطأ التخزين المحلي
    }
  };

  const togglePlanner = () => {
    const next = !showPlanner;
    setShowPlanner(next);

    try {
      localStorage.setItem(OPEN_KEY, String(next));
    } catch {
      // Ignore storage errors.
    }
  };

  const confirmSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setSaveMessage("تم حفظ جدولك بنجاح");

      window.setTimeout(() => {
        setSaveMessage("");
      }, 2500);
    } catch {
      setSaveMessage("تعذر الحفظ على هذا الجهاز");

      window.setTimeout(() => {
        setSaveMessage("");
      }, 3000);
    }
  };

  const updateMeal = (
    day: string,
    mealType: MealType,
    recipeId: string,
  ) => {
    const key = `${weekKey}-${day}`;
    const dayPlan = { ...(plan[key] ?? {}) };

    if (recipeId) {
      dayPlan[mealType] = recipeId;
    } else {
      delete dayPlan[mealType];
    }

    savePlan({ ...plan, [key]: dayPlan });
  };

  const changeWeek = (direction: number) => {
    const date = new Date(`${weekKey}T12:00:00`);
    date.setDate(date.getDate() + direction * 7);
    setWeekKey(date.toISOString().slice(0, 10));
    setSaveMessage("");
  };

  const toggleFastingDay = (day: string) => {
    const fastingDays = settings.fastingDays.includes(day)
      ? settings.fastingDays.filter((item) => item !== day)
      : [...settings.fastingDays, day];

    saveSettings({ ...settings, fastingDays });
  };

  const generatePlan = () => {
    const next = { ...plan };

    const selectedMealTypes = MEAL_TYPES.filter(
      (mealType) => mealType !== "snack",
    ).slice(0, Math.min(settings.mealsPerDay, 3));

    const recipeIndexes: Record<string, number> = {};

    selectedMealTypes.forEach((mealType) => {
      recipeIndexes[mealType] = 0;
    });

    DAYS.forEach((day) => {
      const key = `${weekKey}-${day}`;

      if (settings.fastingDays.includes(day)) {
        next[key] = {};
        return;
      }

      const dayPlan: DayPlan = {};

      selectedMealTypes.forEach((mealType) => {
        const availableRecipes = recipes.filter(
          (recipe) => recipe.mealType === mealType,
        );

        if (availableRecipes.length === 0) return;

        const index = recipeIndexes[mealType] ?? 0;
        const recipe =
          availableRecipes[index % availableRecipes.length];

        if (!recipe) return;
        dayPlan[mealType] = recipe.id;
        recipeIndexes[mealType] = index + 1;
      });

      if (settings.mealsPerDay === 4) {
        const snacks = recipes.filter(
          (recipe) => recipe.mealType === "snack",
        );

        if (snacks.length > 0) {
          const index = recipeIndexes["snack"] ?? 0;
          const snack = snacks[index % snacks.length];

          if (snack) {
            dayPlan.snack = snack.id;
            recipeIndexes["snack"] = index + 1;
          }
        }
      }

      next[key] = dayPlan;
    });

    savePlan(next);
    setSaveMessage("تم إنشاء الجدول وحفظه");

    window.setTimeout(() => {
      setSaveMessage("");
    }, 2500);
  };

  const clearWeek = () => {
    const confirmed = window.confirm(
      "هل تريد مسح جدول هذا الأسبوع؟",
    );

    if (!confirmed) return;

    const next = { ...plan };

    DAYS.forEach((day) => {
      delete next[`${weekKey}-${day}`];
    });

    savePlan(next);
    setSaveMessage("تم مسح جدول هذا الأسبوع");

    window.setTimeout(() => {
      setSaveMessage("");
    }, 2500);
  };

  const recipesFor = (mealType: MealType) =>
    recipes.filter((recipe) => recipe.mealType === mealType);

  const selectedCount = DAYS.reduce((total, day) => {
    const dayPlan = plan[`${weekKey}-${day}`] ?? {};
    return total + Object.values(dayPlan).filter(Boolean).length;
  }, 0);

  const shoppingItems = useMemo(() => {
    const recipeIds = new Set<string>();

    DAYS.forEach((day) => {
      const dayPlan = plan[`${weekKey}-${day}`] ?? {};

      Object.values(dayPlan).forEach((id) => {
        if (id) recipeIds.add(id);
      });
    });

    const items = new Map<string, ShoppingItem>();

    recipes
      .filter((recipe: Recipe) => recipeIds.has(recipe.id))
      .forEach((recipe) => {
        recipe.ingredients.forEach((ingredient, index) => {
          addIngredient(items, ingredient, recipe.id, index);
        });
      });

    return [...items.values()];
  }, [plan, weekKey, recipes]);

  const toggleShoppingStatus = (
    itemId: string,
    status: "purchased" | "pantry",
  ) => {
    const current = shoppingChecks[status];

    const updated = current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId];

    saveShoppingChecks({
      ...shoppingChecks,
      [status]: updated,
    });
  };

  const resetShoppingChecks = () => {
    const visibleIds = shoppingItems.map((item) => item.id);

    saveShoppingChecks({
      purchased: shoppingChecks.purchased.filter(
        (id) => !visibleIds.includes(id),
      ),
      pantry: shoppingChecks.pantry.filter(
        (id) => !visibleIds.includes(id),
      ),
    });
  };

  const pendingItems = shoppingItems.filter(
    (item) =>
      !shoppingChecks.purchased.includes(item.id) &&
      !shoppingChecks.pantry.includes(item.id),
  );

  return (
    <section className="space-y-4">
      <button
        type="button"
        onClick={togglePlanner}
        aria-expanded={showPlanner}
        className="group flex w-full items-center justify-between rounded-2xl border bg-card p-4 text-right shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md active:scale-[0.98]"
      >
        <div>
          <h2 className="text-xl font-bold">
            خطط وجباتك مسبقًا
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {showPlanner
              ? "اضغط لإغلاق جدول الأسبوع"
              : `جدول الأسبوع • ${selectedCount} وجبة محددة`}
          </p>
        </div>

        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <ChevronDown
            className={cn(
              "size-5 transition-transform duration-300",
              showPlanner && "rotate-180",
            )}
          />
        </span>
      </button>

      {showPlanner && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300 space-y-4">
          <div className="space-y-4 rounded-2xl bg-muted p-4">
            <h3 className="font-semibold">إعدادات جدولك</h3>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                عدد أفراد الأسرة
              </span>
              <input
                type="number"
                min="1"
                max="20"
                value={settings.familySize}
                onChange={(event) =>
                  saveSettings({
                    ...settings,
                    familySize: Math.min(
                      20,
                      Math.max(1, Number(event.target.value) || 1),
                    ),
                  })
                }
                className="w-full rounded-xl border bg-background px-3 py-2 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium">
                عدد الوجبات يوميًا
              </span>
              <select
                value={settings.mealsPerDay}
                onChange={(event) =>
                  saveSettings({
                    ...settings,
                    mealsPerDay: Number(event.target.value),
                  })
                }
                className="w-full rounded-xl border bg-background px-3 py-2 transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value={2}>وجبتان</option>
                <option value={3}>3 وجبات</option>
                <option value={4}>3 وجبات + سناك</option>
              </select>
            </label>

            <div className="space-y-2">
              <p className="text-sm font-medium">أيام الصيام</p>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleFastingDay(day)}
                    aria-pressed={settings.fastingDays.includes(day)}
                    className={cn(
                      "rounded-full border px-3 py-2 text-xs transition-all duration-200 active:scale-95",
                      settings.fastingDays.includes(day)
                        ? "border-primary bg-primary text-primary-foreground shadow-sm"
                        : "bg-background text-muted-foreground hover:border-primary/50",
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={generatePlan}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-200 hover:brightness-105 active:scale-[0.98]"
            >
              <WandSparkles className="size-4" />
              إنشاء جدول الأسبوع تلقائيًا
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-muted p-2">
            <button
              type="button"
              onClick={() => changeWeek(-1)}
              className="rounded-lg p-2 transition-all hover:bg-background active:scale-90"
              aria-label="الأسبوع السابق"
            >
              <ChevronRight className="size-5" />
            </button>

            <span className="text-sm font-medium">
              بداية الأسبوع: {weekKey}
            </span>

            <button
              type="button"
              onClick={() => changeWeek(1)}
              className="rounded-lg p-2 transition-all hover:bg-background active:scale-90"
              aria-label="الأسبوع التالي"
            >
              <ChevronLeft className="size-5" />
            </button>
          </div>

          <div className="space-y-4">
            {DAYS.map((day) => {
              const isFasting = settings.fastingDays.includes(day);
              const dayPlan = plan[`${weekKey}-${day}`] ?? {};

              return (
                <div
                  key={day}
                  className="space-y-3 rounded-2xl border p-3 transition-colors hover:border-primary/30"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-primary">
                      {day}
                    </h3>

                    {isFasting && (
                      <span className="rounded-full bg-muted px-3 py-1 text-xs">
                        يوم صيام
                      </span>
                    )}
                  </div>

                  {isFasting ? (
                    <p className="text-sm text-muted-foreground">
                      تم تخصيص هذا اليوم للصيام.
                    </p>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {MEAL_TYPES.filter((mealType) => {
                        if (settings.mealsPerDay === 2) {
                          return ["breakfast", "dinner"].includes(
                            mealType,
                          );
                        }

                        if (settings.mealsPerDay === 3) {
                          return mealType !== "snack";
                        }

                        return true;
                      }).map((mealType) => (
                        <label
                          key={mealType}
                          className="space-y-1.5"
                        >
                          <span className="text-xs font-medium text-muted-foreground">
                            {MEAL_TYPE_LABEL[mealType]}
                          </span>

                          <select
                            value={dayPlan[mealType] ?? ""}
                            onChange={(event) =>
                              updateMeal(
                                day,
                                mealType,
                                event.target.value,
                              )
                            }
                            className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                          >
                            <option value="">اختر وصفة</option>

                            {recipesFor(mealType).map((recipe) => (
                              <option
                                key={recipe.id}
                                value={recipe.id}
                              >
                                {recipe.title}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted p-3">
            <div>
              <p className="text-sm font-semibold">
                الوجبات المحددة: {selectedCount}
              </p>
              <p className="text-xs text-muted-foreground">
                عدد الأفراد: {settings.familySize}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowShoppingList((value) => !value)}
              aria-expanded={showShoppingList}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-all hover:brightness-105 active:scale-95"
            >
              <ShoppingBasket className="size-4" />
              قائمة المشتريات
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  showShoppingList && "rotate-180",
                )}
              />
            </button>
          </div>

          {showShoppingList && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-200 space-y-4 rounded-2xl border p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold">
                  قائمة مشتريات الأسبوع
                </h3>

                <button
                  type="button"
                  onClick={resetShoppingChecks}
                  className="text-xs text-muted-foreground underline transition-colors hover:text-primary active:scale-95"
                >
                  إعادة ضبط العلامات
                </button>
              </div>

              {shoppingItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  اختر وجباتك أولاً لإنشاء قائمة المشتريات.
                </p>
              ) : (
                <>
                  <div className="rounded-xl bg-muted p-3 text-xs leading-6 text-muted-foreground">
                    المقادير المعروضة هي المقادير المكتوبة في الوصفات
                    الحالية. المكونات التي لم تُحدد كميتها ستظهر بوضوح
                    دون تخمين. لم يتم تعديل المقادير حسب عدد أفراد
                    الأسرة لعدم تحديد عدد الحصص الأصلي للوصفات.
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs">
                    <span>المتبقي: {pendingItems.length}</span>

                    <span>
                      تم شراؤه:{" "}
                      {
                        shoppingChecks.purchased.filter((id) =>
                          shoppingItems.some((item) => item.id === id),
                        ).length
                      }
                    </span>

                    <span>
                      موجود بالمنزل:{" "}
                      {
                        shoppingChecks.pantry.filter((id) =>
                          shoppingItems.some((item) => item.id === id),
                        ).length
                      }
                    </span>
                  </div>

                  <ul className="space-y-3">
                    {shoppingItems.map((item) => {
                      const isPurchased =
                        shoppingChecks.purchased.includes(item.id);
                      const isInPantry =
                        shoppingChecks.pantry.includes(item.id);

                      return (
                        <li
                          key={item.id}
                          className={cn(
                            "space-y-2 rounded-xl border p-3 transition-colors",
                            isPurchased || isInPantry
                              ? "bg-muted/60"
                              : "bg-background",
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  "text-sm font-medium",
                                  (isPurchased || isInPantry) &&
                                    "text-muted-foreground line-through",
                                )}
                              >
                                {item.label}
                              </p>

                              <p className="mt-1 text-xs text-muted-foreground">
                                {formatQuantity(item)}
                              </p>
                            </div>

                            {!item.knownQuantity && (
                              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] text-amber-800">
                                تحتاج تحديد كمية
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-3 border-t pt-2">
                            <label className="inline-flex items-center gap-2 text-xs">
                              <input
                                type="checkbox"
                                checked={isInPantry}
                                onChange={() =>
                                  toggleShoppingStatus(item.id, "pantry")
                                }
                                disabled={isPurchased}
                                className="size-4 accent-primary"
                              />
                              <Home className="size-3.5" />
                              موجود بالمنزل
                            </label>

                            <label className="inline-flex items-center gap-2 text-xs">
                              <input
                                type="checkbox"
                                checked={isPurchased}
                                onChange={() =>
                                  toggleShoppingStatus(item.id, "purchased")
                                }
                                disabled={isInPantry}
                                className="size-4 accent-primary"
                              />
                              تم شراؤه
                            </label>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={confirmSave}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98]"
            >
              <Save className="size-4" />
              حفظ جدول الأسبوع
            </button>

            <button
              type="button"
              onClick={clearWeek}
              className="inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-4 py-3 text-sm text-destructive transition-all hover:bg-destructive/5 active:scale-95"
            >
              <RotateCcw className="size-4" />
              مسح الجدول
            </button>
          </div>

          {saveMessage && (
            <div
              role="status"
              className="flex animate-in fade-in items-center justify-center gap-2 rounded-xl bg-allowed-soft px-4 py-3 text-sm font-medium text-allowed"
            >
              <CheckCircle2 className="size-4" />
              {saveMessage}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
