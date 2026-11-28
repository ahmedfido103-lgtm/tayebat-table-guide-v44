export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export const MEAL_TYPE_LABEL: Record<MealType, string> = {
  breakfast: "فطار",
  lunch: "غداء",
  dinner: "عشاء",
  snack: "سناكس وتحلية",
};

export interface RecipeIngredient {
  /** Original ingredient description; kept for display and meal checking. */
  text: string;

  /** Linked food from the guide, used by the meal checker. */
  foodIds?: string[];

  /** Exact quantity, only when explicitly stated in the recipe. */
  quantity?: number;

  /** Minimum quantity, for an explicitly stated range. */
  minQuantity?: number;

  /** Maximum quantity, for an explicitly stated range. */
  maxQuantity?: number;

  /** Unit for the structured quantity. */
  unit?: string;

  /**
   * Normalized shopping-list key.
   * Only add this when the ingredient can safely be grouped with the same item.
   */
  shoppingKey?: string;

  /** True when the ingredient description offers alternatives. */
  isAlternative?: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  mealType: MealType;
  prepMinutes: number;
  frequency?: string;

  /**
   * Number of servings represented by the listed quantities.
   * Left undefined until a reliable serving size is provided.
   */
  baseServings?: number;

  ingredients: RecipeIngredient[];
  steps: string[];
  image?: string;
}

/** Recipe photos are CDN asset pointers named after the recipe id. */
const recipeImages = import.meta.glob<{ url: string }>(
  "/src/assets/recipes/*.asset.json",
  {
    eager: true,
    import: "default",
  },
);

const RECIPE_SEEDS: Omit<Recipe, "image">[] = [
  {
    id: "toast-cheddar",
    title: "توست محمص بالزبدة والجبنة الشيدر السايحة",
    mealType: "breakfast",
    prepMinutes: 10,
    ingredients: [
      {
        text: "2 شريحة توست قمح كامل (سن)",
        quantity: 2,
        unit: "شريحة",
        shoppingKey: "whole-wheat-toast",
        foodIds: ["whole-wheat-toast"],
      },
      {
        text: "ملعقة صغيرة زبدة طبيعية",
        quantity: 1,
        unit: "ملعقة صغيرة",
        shoppingKey: "butter",
        foodIds: ["butter"],
      },
      {
        text: "شريحة جبنة شيدر أو جودة معتقة",
        quantity: 1,
        unit: "شريحة",
        isAlternative: true,
        foodIds: ["cheddar"],
      },
      {
        text: "كوب شاي أخضر أو قهوة تركي للتقديم",
        quantity: 1,
        unit: "كوب",
        isAlternative: true,
        foodIds: ["green-tea"],
      },
    ],
    steps: [
      "تُدهن شرائح التوست بالزبدة.",
      "تُحمص في طاسة ساخنة أو في التوستر.",
      "تُوضع الجبنة بين الشريحتين حتى تذوب.",
      "تُقدم مع كوب شاي أخضر أو قهوة تركي.",
    ],
  },
  {
    id: "mashed-potato",
    title: "بطاطس مهروسة بالزبدة والسمن البلدي",
    mealType: "breakfast",
    prepMinutes: 30,
    ingredients: [
      {
        text: "2 حبة بطاطس متوسطة",
        quantity: 2,
        unit: "حبة متوسطة",
        shoppingKey: "potato",
        foodIds: ["potato"],
      },
      {
        text: "ملعقة كبيرة زبدة طبيعية أو سمن بلدي",
        quantity: 1,
        unit: "ملعقة كبيرة",
        isAlternative: true,
        foodIds: ["butter"],
      },
      {
        text: "رشة ملح خفيفة",
      },
    ],
    steps: [
      "تُسلق البطاطس جيداً حتى تنضج.",
      "تُقشر وتُهرس وهي ساخنة.",
      "تُضاف الزبدة والملح وتُقلب حتى تصبح كريمية.",
      "تُؤكل بالمعلقة أو مع توست القمح الكامل.",
    ],
  },
  {
    id: "dates-butter",
    title: "فطار التمر والزبدة الصباحي (الطاقة السريعة)",
    mealType: "breakfast",
    prepMinutes: 5,
    ingredients: [
      {
        text: "من 3 إلى 5 تمرات منزوعة النوى",
        minQuantity: 3,
        maxQuantity: 5,
        unit: "تمرة",
        shoppingKey: "dates",
        foodIds: ["dates"],
      },
      {
        text: "ملعقة صغيرة زبدة طبيعية",
        quantity: 1,
        unit: "ملعقة صغيرة",
        shoppingKey: "butter",
        foodIds: ["butter"],
      },
      {
        text: "كوب ماء دافئ",
        quantity: 1,
        unit: "كوب",
        shoppingKey: "water",
      },
      {
        text: "فنجان قهوة تركي سادة أو بسكر خفيف",
        quantity: 1,
        unit: "فنجان",
        isAlternative: true,
        foodIds: ["turkish-coffee"],
      },
    ],
    steps: [
      "يُشرب كوب الماء الدافئ أولاً.",
      "يُحشى التمر بالزبدة.",
      "يُتناول مع فنجان قهوة تركي سادة أو بسكر خفيف.",
    ],
  },
  {
    id: "rice-meat",
    title: "أرز أبيض مفلفل بالسمن البلدي مع لحم محمر",
    mealType: "lunch",
    prepMinutes: 90,
    frequency: "مسموح مرتين أسبوعياً",
    ingredients: [
      {
        text: "كوب أرز مصري",
        quantity: 1,
        unit: "كوب",
        shoppingKey: "rice-egyptian",
        foodIds: ["rice-egyptian"],
      },
      {
        text: "ملعقة سمن بلدي",
        quantity: 1,
        unit: "ملعقة",
        foodIds: ["ghee"],
      },
      {
        text: "شرائح لحم بقري أو ضاني",
        isAlternative: true,
        foodIds: ["beef"],
      },
      {
        text: "ملح وفلفل أسود وحبهان وورق لورا فقط",
      },
    ],
    steps: [
      "يُسلق اللحم في ماء مع الحبهان وورق اللورا والملح حتى ينضج.",
      "يُحمر اللحم المسلوق في ملعقة سمن بلدي.",
      "يُطهى الأرز الأبيض بالشوربة الناتجة والسمن البلدي.",
      "يُقدم ساخناً. (بدون بصل أو ثوم أو طماطم)",
    ],
  },
  {
    id: "stuffed-veg",
    title: "محشي كوسا وباذنجان على طريقة الطيبات",
    mealType: "lunch",
    prepMinutes: 75,
    ingredients: [
      {
        text: "كوسا وباذنجان مقور",
        isAlternative: true,
        foodIds: ["stuffed-zucchini", "stuffed-eggplant"],
      },
      {
        text: "أرز مصري مغسول",
        foodIds: ["rice-egyptian"],
      },
      {
        text: "ملعقتان سمن بلدي",
        quantity: 2,
        unit: "ملعقة",
        foodIds: ["ghee"],
      },
      {
        text: "رشة ملح وفلفل وكمون",
      },
      {
        text: "مرقة لحم صافية",
      },
    ],
    steps: [
      "يُخلط الأرز المغسول مع السمن البلدي والتوابل فقط (بدون بصل أو طماطم أو خضرة).",
      "تُحشى الكوسا والباذنجان بخليط الأرز.",
      "تُرص في الحلة وتُسقى بالمرقة الساخنة.",
      "تُترك على نار هادئة حتى تمام النضج.",
    ],
  },
  {
    id: "grilled-fish",
    title: "سمك ماكريل أو سردين مشوي مع أرز أبيض",
    mealType: "lunch",
    prepMinutes: 35,
    frequency: "مسموح مرة أسبوعياً",
    ingredients: [
      {
        text: "سمك بحري (ماكريل أو سردين)",
        isAlternative: true,
        foodIds: ["mackerel"],
      },
      {
        text: "زيت زيتون",
        foodIds: ["olive-oil"],
      },
      {
        text: "رشة كمون وملح",
      },
      {
        text: "أرز أبيض مطهي بزيت الذرة",
        foodIds: ["rice-egyptian", "corn-oil"],
      },
    ],
    steps: [
      "يُنظف السمك جيداً.",
      "يُتبل بالملح والكمون وزيت الزيتون فقط (بدون ثوم أو ليمون).",
      "يُشوى في الفرن حتى ينضج.",
      "يُقدم مع الأرز الأبيض.",
    ],
  },
  {
    id: "potato-wedges",
    title: "بطاطس ودجز مشوية في الفرن بزيت الزيتون والزعتر",
    mealType: "dinner",
    prepMinutes: 35,
    ingredients: [
      {
        text: "حبتان بطاطس مقطعة أصابع سميكة بالقشر بعد غسلها جيداً",
        quantity: 2,
        unit: "حبة",
        shoppingKey: "potato",
        foodIds: ["potato"],
      },
      {
        text: "ملعقة كبيرة زيت زيتون",
        quantity: 1,
        unit: "ملعقة كبيرة",
        shoppingKey: "olive-oil",
        foodIds: ["olive-oil"],
      },
      {
        text: "رشة زعتر جاف وملح",
      },
    ],
    steps: [
      "تُقلب البطاطس مع زيت الزيتون والزعتر والملح.",
      "تُفرد في صينية.",
      "تُدخل فرناً ساخناً لمدة 25 دقيقة حتى تتحمر وتقرمش.",
    ],
  },
  {
    id: "toast-jam",
    title: "توست القمح الكامل بالمربى والزبدة",
    mealType: "dinner",
    prepMinutes: 5,
    ingredients: [
      {
        text: "شريحتان توست قمح كامل",
        quantity: 2,
        unit: "شريحة",
        shoppingKey: "whole-wheat-toast",
        foodIds: ["whole-wheat-toast"],
      },
      {
        text: "ملعقة زبدة طبيعية",
        foodIds: ["butter"],
      },
      {
        text: "ملعقة مربى (تين أو فراولة أو مشمش)",
        isAlternative: true,
        foodIds: ["jam"],
      },
    ],
    steps: [
      "تُدهن شرائح التوست بالزبدة.",
      "تُضاف طبقة خفيفة من المربى.",
      "تُقدم كوجبة عشاء خفيفة ومشبعة.",
    ],
  },
  {
    id: "popcorn",
    title: "فشار طبيعي بزيت الذرة",
    mealType: "snack",
    prepMinutes: 10,
    ingredients: [
      {
        text: "نصف كوب ذرة فشار",
        quantity: 0.5,
        unit: "كوب",
        shoppingKey: "popcorn-kernels",
      },
      {
        text: "ملعقة كبيرة زيت ذرة أو عباد شمس",
        quantity: 1,
        unit: "ملعقة كبيرة",
        isAlternative: true,
        foodIds: ["corn-oil"],
      },
      {
        text: "رشة ملح",
      },
    ],
    steps: [
      "يُسخن الزيت في حلة مغطاة.",
      "تُضاف حبات الذرة على نار متوسطة مع الرج حتى تتفتح بالكامل.",
      "يُرش بالملح ويُقدم.",
    ],
  },
  {
    id: "nuts-mix",
    title: "طبق مكسرات غير مملحة",
    mealType: "snack",
    prepMinutes: 5,
    ingredients: [
      {
        text: "لوز طبيعي غير مملح",
        foodIds: ["almond"],
      },
      {
        text: "عين جمل طبيعي غير مملح",
        foodIds: ["walnut"],
      },
    ],
    steps: [
      "تُختار المكسرات الطبيعية غير المملحة.",
      "تُوضع كمية مناسبة في طبق صغير.",
      "تُقدم كما هي دون إضافة ملح أو زيوت.",
    ],
  },
];

export const RECIPES: Recipe[] = RECIPE_SEEDS.map((recipe) => {
  const image =
    recipe.id === "nuts-mix"
      ? "/recipe-nuts.PNG"
      : recipeImages[`/src/assets/recipes/${recipe.id}.asset.json`]?.url;

  return image ? { ...recipe, image } : recipe;
});

export type RecipeFilter = "all" | "favorites" | MealType;

export function filterRecipes(
  filter: RecipeFilter,
  favorites: string[] = [],
  recipes: Recipe[] = RECIPES,
): Recipe[] {
  if (filter === "all") return recipes;

  if (filter === "favorites") {
    return recipes.filter((r) => favorites.includes(r.id));
  }

  return recipes.filter((r) => r.mealType === filter);
}

export function toggleFavorite(favorites: string[], id: string): string[] {
  return favorites.includes(id)
    ? favorites.filter((x) => x !== id)
    : [...favorites, id];
}

export function recipeFoodIds(recipe: Recipe): string[] {
  return [...new Set(recipe.ingredients.flatMap((i) => i.foodIds ?? []))];
}
