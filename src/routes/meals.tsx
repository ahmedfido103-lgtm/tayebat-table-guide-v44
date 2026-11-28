import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  Clock,
  HeartOff,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
} from "lucide-react";
import {
  MEAL_TYPE_LABEL,
  RECIPES,
  type Recipe,
  type RecipeFilter,
  type MealType,
} from "@/data/recipes";
import { PageHeader } from "@/components/tayebat/app-shell";
import { MealChecker } from "@/components/tayebat/meal-checker";
import {
  FavoriteButton,
  RecipeDrawer,
} from "@/components/tayebat/recipe-drawer";
import { WeeklyMealPlanner } from "@/components/tayebat/weekly-meal-planner";
import { useFavoriteRecipes } from "@/hooks/use-favorites";
import { useRecipes } from "@/hooks/use-recipes";
import { cn } from "@/lib/utils";
import { onRecipeViewFinished } from "@/lib/native/ads";

export const Route = createFileRoute("/meals")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "وصفات الطيبات اليومية وحاسبة الوجبة | دليل الطيبات" },
      {
        name: "description",
        content:
          "وصفات يومية متوافقة مع نظام الطيبات للفطار والغداء والعشاء والسناكس، مع مخطط أسبوعي للوجبات.",
      },
      { property: "og:title", content: "وصفات الطيبات اليومية" },
      {
        property: "og:description",
        content:
          "وصفات فطار وغداء وعشاء وسناكس، مع إمكانية تخطيط الوجبات الأسبوعية.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MealsPage,
});

const FILTERS: { value: RecipeFilter; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "breakfast", label: MEAL_TYPE_LABEL.breakfast },
  { value: "lunch", label: MEAL_TYPE_LABEL.lunch },
  { value: "dinner", label: MEAL_TYPE_LABEL.dinner },
  { value: "snack", label: MEAL_TYPE_LABEL.snack },
  { value: "favorites", label: "المفضلة" },
];

const EMPTY_FORM = {
  title: "",
  mealType: "breakfast" as MealType,
  prepMinutes: "15",
  frequency: "",
  image: "",
  ingredients: "",
  steps: "",
};

function MealsPage() {
  const [filter, setFilter] = useState<RecipeFilter>("all");
  const [openRecipe, setOpenRecipe] = useState<Recipe | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { favorites, toggle } = useFavoriteRecipes();
  const {
    recipes: allRecipes,
    addRecipe,
    updateRecipe,
    deleteRecipe,
  } = useRecipes();

  const checkerRef = useRef<HTMLDivElement>(null);

  const builtInIds = useMemo(
    () => new Set(RECIPES.map((recipe) => recipe.id)),
    [],
  );

  const recipes = useMemo(() => {
    if (filter === "favorites") {
      return allRecipes.filter((recipe) =>
        favorites.includes(recipe.id),
      );
    }

    if (filter === "all") {
      return allRecipes;
    }

    return allRecipes.filter(
      (recipe) => recipe.mealType === filter,
    );
  }, [allRecipes, favorites, filter]);

  const closeRecipe = () => {
    setOpenRecipe(null);
    onRecipeViewFinished();
  };

  const checkRecipe = (recipe: Recipe) => {
    setOpenRecipe(null);
    setSelected(
      recipe.ingredients.flatMap(
        (ingredient) => ingredient.foodIds ?? [],
      ),
    );

    setTimeout(
      () =>
        checkerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        }),
      300,
    );
  };

  const startNewRecipe = () => {
    setEditingRecipe(null);
    setForm(EMPTY_FORM);
    setShowEditor(true);
  };

  const startEditingRecipe = (recipe: Recipe) => {
    if (builtInIds.has(recipe.id)) return;

    setEditingRecipe(recipe);
    setForm({
      title: recipe.title,
      mealType: recipe.mealType,
      prepMinutes: String(recipe.prepMinutes),
      frequency: recipe.frequency ?? "",
      image: recipe.image ?? "",
      ingredients: recipe.ingredients
        .map((ingredient) => ingredient.text)
        .join("\n"),
      steps: recipe.steps.join("\n"),
    });
    setOpenRecipe(null);
    setShowEditor(true);
  };

  const saveRecipe = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = form.title.trim();
    const ingredients = form.ingredients
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((text) => ({ text }));

    const steps = form.steps
      .split("\n")
      .map((step) => step.trim())
      .filter(Boolean);

    const prepMinutes = Number(form.prepMinutes);

    if (
      !title ||
      ingredients.length === 0 ||
      steps.length === 0 ||
      !Number.isFinite(prepMinutes) ||
      prepMinutes < 0
    ) {
      window.alert("يرجى إدخال اسم الوصفة والمكونات والخطوات ووقت صحيح للتحضير.");
      return;
    }

    const recipe: Recipe = {
      id:
        editingRecipe?.id ??
        `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      mealType: form.mealType,
      prepMinutes,
      ...(form.frequency.trim() ? { frequency: form.frequency.trim() } : {}),
      ...(form.image.trim() ? { image: form.image.trim() } : {}),
      ingredients,
      steps,
    };

    if (editingRecipe) {
      updateRecipe(recipe);
    } else {
      addRecipe(recipe);
    }

    setShowEditor(false);
    setEditingRecipe(null);
    setForm(EMPTY_FORM);
    setFilter("all");
  };

  const removeRecipe = (recipe: Recipe) => {
    if (builtInIds.has(recipe.id)) return;

    const confirmed = window.confirm(
      `هل أنت متأكد من حذف وصفة "${recipe.title}"؟`,
    );

    if (!confirmed) return;

    deleteRecipe(recipe.id);

    if (openRecipe?.id === recipe.id) {
      setOpenRecipe(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="مطبخ الطيبات"
        title="وصفات وأفكار وجبات"
        subtitle="وصفات يومية بخطوات واضحة، واضبط جدول وجباتك للأسبوع."
      />

      <div className="space-y-8 px-4">
        <WeeklyMealPlanner recipes={allRecipes} />

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                الوصفات
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                اضغط على أي وصفة لمعرفة المكونات وخطوات التحضير.
              </p>
            </div>

            <button
              type="button"
              onClick={startNewRecipe}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="size-4" />
              إضافة وصفة
            </button>
          </div>

          {showEditor && (
            <form
              onSubmit={saveRecipe}
              className="space-y-4 rounded-2xl border bg-card p-4 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">
                  {editingRecipe ? "تعديل الوصفة" : "إضافة وصفة جديدة"}
                </h3>

                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  aria-label="إغلاق"
                  className="rounded-full p-2 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">اسم الوصفة</label>
                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  placeholder="مثال: سلطة خضروات"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-sm font-medium">نوع الوجبة</label>
                  <select
                    value={form.mealType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        mealType: event.target.value as MealType,
                      })
                    }
                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  >
                    <option value="breakfast">فطار</option>
                    <option value="lunch">غداء</option>
                    <option value="dinner">عشاء</option>
                    <option value="snack">سناكس</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium">
                    وقت التحضير بالدقائق
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.prepMinutes}
                    onChange={(event) =>
                      setForm({ ...form, prepMinutes: event.target.value })
                    }
                    className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">
                  معدل التكرار (اختياري)
                </label>
                <input
                  value={form.frequency}
                  onChange={(event) =>
                    setForm({ ...form, frequency: event.target.value })
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  placeholder="مثال: حسب النظام المعتمد"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">
                  رابط صورة الوصفة (اختياري)
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(event) =>
                    setForm({ ...form, image: event.target.value })
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  placeholder="https://..."
                  dir="ltr"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">
                  المكونات — كل مكون في سطر
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.ingredients}
                  onChange={(event) =>
                    setForm({ ...form, ingredients: event.target.value })
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  placeholder={"المكون الأول\nالمكون الثاني\nالمكون الثالث"}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium">
                  خطوات التحضير — كل خطوة في سطر
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.steps}
                  onChange={(event) =>
                    setForm({ ...form, steps: event.target.value })
                  }
                  className="w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
                  placeholder={"الخطوة الأولى\nالخطوة الثانية\nالخطوة الثالثة"}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                >
                  <Save className="size-4" />
                  حفظ الوصفة
                </button>

                <button
                  type="button"
                  onClick={() => setShowEditor(false)}
                  className="rounded-full border px-5 py-2.5 text-sm"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}

          <div className="sticky top-[var(--app-top-inset)] z-20 flex flex-wrap gap-2 bg-background/95 py-3 backdrop-blur">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={filter === f.value}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
                  filter === f.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground",
                )}
              >
                {f.label}

                {f.value === "favorites" && favorites.length > 0 && (
                  <span className="ms-1.5 text-xs opacity-75">
                    {favorites.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {recipes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
              <HeartOff className="size-8" />
              <p>
                لا توجد وصفات في هذه القائمة حتى الآن.
              </p>
            </div>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {recipes.map((recipe, i) => {
                const isBuiltIn = builtInIds.has(recipe.id);

                return (
                  <li
                    key={recipe.id}
                    className="animate-rise"
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-soft">
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setOpenRecipe(recipe)}
                        onKeyDown={(event) => {
                          if (
                            event.key === "Enter" ||
                            event.key === " "
                          ) {
                            event.preventDefault();
                            setOpenRecipe(recipe);
                          }
                        }}
                        className="cursor-pointer text-right"
                      >
                        <div className="relative">
                          {recipe.image ? (
                            <img
                              src={recipe.image}
                              alt={recipe.title}
                              loading="lazy"
                              className="aspect-[16/9] w-full object-cover"
                            />
                          ) : (
                            <div className="aspect-[16/9] w-full bg-muted" />
                          )}

                          <span className="absolute start-3 top-3 rounded-full bg-card/90 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground backdrop-blur">
                            {MEAL_TYPE_LABEL[recipe.mealType]}
                          </span>

                          <div
                            className="absolute end-3 top-3"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <FavoriteButton
                              active={favorites.includes(recipe.id)}
                              onClick={() => toggle(recipe.id)}
                            />
                          </div>
                        </div>

                        <div className="flex flex-col p-4 pb-2">
                          <h3 className="font-display font-semibold leading-snug">
                            {recipe.title}
                          </h3>

                          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                            {recipe.ingredients
                              .map((ingredient) => ingredient.text)
                              .join("، ")}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-gold-foreground">
                              <Clock className="size-3.5" />
                              {recipe.prepMinutes} دقيقة
                            </span>

                            {recipe.frequency && (
                              <span className="rounded-full bg-allowed-soft px-2.5 py-1 text-allowed">
                                {recipe.frequency}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {!isBuiltIn && (
                        <div className="flex gap-2 px-4 pb-4">
                          <button
                            type="button"
                            onClick={() => startEditingRecipe(recipe)}
                            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium"
                          >
                            <Pencil className="size-3.5" />
                            تعديل
                          </button>

                          <button
                            type="button"
                            onClick={() => removeRecipe(recipe)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                            حذف
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div ref={checkerRef} className="scroll-mt-20">
          <MealChecker
            selected={selected}
            onChange={setSelected}
          />
        </div>
      </div>

      <RecipeDrawer
        recipe={openRecipe}
        isFavorite={
          openRecipe
            ? favorites.includes(openRecipe.id)
            : false
        }
        onToggleFavorite={toggle}
        onCheck={checkRecipe}
        onClose={closeRecipe}
      />
    </>
  );
}
