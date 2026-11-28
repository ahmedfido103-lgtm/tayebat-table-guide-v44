export type FoodStatus = "staple" | "limited" | "forbidden";
export type Frequency = "daily" | "alternate" | "weekly" | "twiceWeekly" | "moderate" | "never";

export interface Food {
  id: string;
  name: string;
  category: string;
  status: FoodStatus;
  frequency: Frequency;
  note: string;
  aliases?: string[];
  image?: string;
}

export const STATUS_LABEL: Record<FoodStatus, string> = {
  staple: "أساسي يومي",
  limited: "مسموح بتكرار محدد",
  forbidden: "ممنوع تماماً",
};

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  daily: "يومي",
  alternate: "يوم ويوم",
  weekly: "أسبوعي",
  twiceWeekly: "2 إلى 3 مرات أسبوعياً",
  moderate: "باعتدال",
  never: "ممنوع",
};

type Seed = Omit<Food, "category" | "status" | "frequency" | "note"> &
  Partial<Pick<Food, "note" | "frequency">>;

/** Food photos are CDN asset pointers named after the food id. */
const foodImages = import.meta.glob<{ url: string }>("/src/assets/foods/*.asset.json", {
  eager: true,
  import: "default",
});

function group(
  category: string,
  status: FoodStatus,
  frequency: Frequency,
  note: string,
  items: Seed[],
): Food[] {
  return items.map((item) => {
    const image = foodImages[`/src/assets/foods/${item.id}.asset.json`]?.url;

    return {
      category,
      status,
      note,
      ...item,
      frequency: item.frequency ?? frequency,
      ...(image ? { image } : {}),
    };
  });
}

const STAPLE_NOTE = "من الأساسيات الخمسة: مسموح يومياً باعتدال وعند الجوع فقط.";

export const FOODS: Food[] = [
  // أولاً: الأساسيات الخمسة
  ...group("الأساسيات: الأرز", "staple", "daily", STAPLE_NOTE, [
    { id: "rice-egyptian", name: "الأرز الأبيض المصري", note: "مسموح يومياً، ويفضل طهيه بدون ثوم.", aliases: ["رز"] },
    { id: "rice-basmati", name: "الأرز البسمتي", note: "مسموح يومياً، ويفضل طهيه بدون ثوم.", aliases: ["رز", "بسمتي"] },
  ]),
  ...group("الأساسيات: البطاطس", "staple", "daily", "مسموحة يومياً: مسلوقة، مشوية، أو مقلية بزيت الذرة أو عباد الشمس.", [
    { id: "potato", name: "البطاطس", aliases: ["بطاطس محمرة", "بطاطس مسلوقة"] },
    { id: "plain-chips", name: "الشيبسي السادة", note: "مسموح يومياً باعتدال، النوع السادة فقط.", aliases: ["شيبس", "chips"] },
  ]),
  ...group("الأساسيات: التمر", "staple", "daily", "مسموح يومياً من 1 إلى 6 تمرات.", [
    { id: "dates", name: "التمر", aliases: ["بلح", "تمور"] },
  ]),
  ...group("الأساسيات: الدهون", "staple", "daily", STAPLE_NOTE, [
    { id: "butter", name: "الزبدة الطبيعية", aliases: ["زبده"] },
    { id: "ghee", name: "السمن البلدي", aliases: ["سمنة بلدي"] },
    { id: "olive-oil", name: "زيت الزيتون" },
    { id: "corn-oil", name: "زيت الذرة" },
    { id: "sunflower-oil", name: "زيت عباد الشمس" },
  ]),
  ...group("الأساسيات: التحلية", "staple", "daily", "مسموح يومياً باعتدال للتحلية.", [
    { id: "white-sugar", name: "السكر الأبيض", aliases: ["سكر"] },
    { id: "honey", name: "العسل الطبيعي", aliases: ["عسل نحل"] },
    { id: "jam", name: "المربى", aliases: ["مربي"] },
  ]),

  // ثانياً: المسموحات بشروط وتكرار محدد
  ...group("الخبز", "limited", "moderate", "توست القمح الكامل (الردة/السن) فقط، باعتدال. أي خبز من الدقيق الأبيض ممنوع.", [
    { id: "whole-wheat-toast", name: "توست القمح الكامل (الردة/السن)", aliases: ["توست", "عيش ردة", "خبز اسمر", "عيش سن"] },
  ]),
  ...group("اللحوم الحمراء", "limited", "alternate", "مسموحة بقاعدة \"يوم آه ويوم لأ\" (مرة أو مرتين أسبوعياً).", [
    { id: "beef", name: "اللحم البقري", aliases: ["لحمة", "لحم"] },
    { id: "buffalo", name: "اللحم الجاموسي", aliases: ["جاموس", "لحمة"] },
    { id: "veal", name: "البتلو", aliases: ["عجل"] },
    { id: "lamb", name: "اللحم الضاني", aliases: ["خروف", "ضأن"] },
    { id: "goat", name: "لحم الماعز", aliases: ["معيز", "ماعز"] },
    { id: "camel", name: "لحم الجمل", aliases: ["جمل"] },
    { id: "liver", name: "الكبدة", aliases: ["كبد"] },
    { id: "trotters", name: "الكوارع" },
  ]),
  ...group("الطيور المسموحة", "limited", "weekly", "الحمام والسمان واليمام فقط، مسموح أسبوعياً. باقي الدواجن ممنوعة.", [
    { id: "pigeon", name: "الحمام", aliases: ["حمام محشي"] },
    { id: "quail", name: "السمان", aliases: ["سمانة"] },
    { id: "yamam", name: "اليمام" },
  ]),
  ...group("الأسماك", "limited", "weekly", "أسماك البحر فقط، مسموح مرة أسبوعياً.", [
    { id: "sardine", name: "السردين", aliases: ["سمك"] },
    { id: "mackerel", name: "المكريل", aliases: ["سمك", "ماكريل"] },
    { id: "shrimp", name: "الجمبري", aliases: ["روبيان", "قريدس"] },
  ]),
  ...group("الأجبان", "limited", "moderate", "الأجبان المطبوخة والمعتقة فقط، باعتدال.", [
    { id: "cheddar", name: "جبنة الشيدر", aliases: ["شيدر", "جبن"] },
    { id: "gouda", name: "جبنة الجودة", aliases: ["جودا", "جبن"] },
    { id: "flemish", name: "الجبنة الفلمنك", aliases: ["فلمنك", "جبن"] },
    { id: "emmental", name: "جبنة الإمنتال", aliases: ["امنتال", "جبن"] },
    { id: "roquefort", name: "جبنة الريكفورد", aliases: ["روكفور", "ريكفورد", "جبن"] },
  ]),
  ...group("الفواكه المسموحة", "limited", "twiceWeekly", "مسموحة من مرتين إلى 3 مرات أسبوعياً.", [
    { id: "grapes", name: "العنب" },
    { id: "figs", name: "التين" },
    { id: "banana", name: "الموز" },
    { id: "mango", name: "المانجو", aliases: ["مانجا"] },
    { id: "guava", name: "الجوافة", note: "مسموحة من مرتين إلى 3 مرات أسبوعياً، بدون البذر." },
    { id: "peach", name: "الخوخ" },
    { id: "plum", name: "البرقوق" },
    { id: "kiwi", name: "الكيوي" },
    { id: "strawberry", name: "الفراولة" },
    { id: "apple", name: "التفاح المقشر", note: "مسموح من مرتين إلى 3 مرات أسبوعياً، بعد التقشير.", aliases: ["تفاح"] },
  ]),
  ...group("المشروبات المسموحة", "limited", "moderate", "من المشروبات المسموحة في النظام، باعتدال.", [
    { id: "turkish-coffee", name: "القهوة التركي", aliases: ["قهوه", "بن"] },
    { id: "green-tea", name: "الشاي الأخضر", aliases: ["شاي"] },
    { id: "thyme-drink", name: "الزعتر", aliases: ["زعتر مشروب"] },
    { id: "juice-guava", name: "عصير الجوافة المعلب", note: "العصائر المعلبة المضمونة فقط، باعتدال.", aliases: ["عصير"] },
    { id: "juice-grape", name: "عصير العنب المعلب", note: "العصائر المعلبة المضمونة فقط، باعتدال.", aliases: ["عصير"] },
    { id: "juice-mango", name: "عصير المانجو المعلب", note: "العصائر المعلبة المضمونة فقط، باعتدال.", aliases: ["عصير"] },
    { id: "qamar-eldin", name: "قمر الدين", note: "من العصائر المعلبة المضمونة، باعتدال.", aliases: ["عصير مشمش"] },
  ]),
  ...group("المكسرات", "limited", "moderate", "غير مملحة وبكميات قليلة.", [
    { id: "almond", name: "اللوز", aliases: ["مكسرات"] },
    { id: "walnut", name: "عين الجمل", aliases: ["جوز", "مكسرات"] },
    { id: "cashew", name: "الكاجو", aliases: ["مكسرات"] },
    { id: "pistachio", name: "الفستق", aliases: ["مكسرات"] },
    { id: "pine-nut", name: "الصنوبر", aliases: ["مكسرات"] },
  ]),
  ...group("خضروات مطهية محددة", "limited", "moderate", "مطهية فقط، بدون طماطم أو بصل أو خضرة.", [
    { id: "stuffed-zucchini", name: "محشي الكوسا", aliases: ["كوسة", "كوسا"] },
    { id: "stuffed-eggplant", name: "محشي الباذنجان", aliases: ["بتنجان", "باذنجان"] },
  ]),

  // ثالثاً: الممنوعات تماماً
  ...group("الدقيق الأبيض ومشتقاته", "forbidden", "never", "ممنوع تماماً ويُبطل النظام.", [
    { id: "white-flour", name: "الدقيق الأبيض", aliases: ["طحين"] },
    { id: "fino-bread", name: "العيش الفينو", aliases: ["خبز", "عيش"] },
    { id: "baladi-bread", name: "العيش البلدي الأبيض", aliases: ["خبز", "عيش"] },
    { id: "pasta", name: "المكرونة", aliases: ["معكرونة", "باستا"] },
    { id: "pastries", name: "المعجنات" },
    { id: "pate", name: "الباتيه" },
    { id: "gullash", name: "الجلاش", aliases: ["رقائق"] },
    { id: "cake", name: "الكيك", aliases: ["كعك", "تورتة"] },
  ]),
  ...group("منتجات الألبان الطازجة", "forbidden", "never", "ممنوع تماماً ويُبطل النظام.", [
    { id: "milk", name: "الحليب (اللبن)", aliases: ["لبن", "حليب"] },
    { id: "yogurt", name: "الزبادي", aliases: ["زبادى"] },
    { id: "rayeb", name: "اللبن الرايب" },
    { id: "cottage", name: "الجبنة القريش", aliases: ["جبن"] },
    { id: "white-cheese", name: "الجبنة البيضاء", aliases: ["جبن", "جبنة فيتا"] },
    { id: "roumi", name: "الجبنة الرومي", aliases: ["جبن"] },
  ]),
  ...group("البيض", "forbidden", "never", "البيض بجميع أنواعه ممنوع تماماً.", [
    { id: "eggs", name: "البيض", aliases: ["بيضة", "بيض مسلوق", "اومليت"] },
  ]),
  ...group("الدواجن", "forbidden", "never", "ممنوعة تماماً. المسموح من الطيور: الحمام والسمان واليمام فقط.", [
    { id: "chicken", name: "الفراخ (الدجاج)", aliases: ["فراخ", "دجاج", "فرخة"] },
    { id: "duck", name: "البط" },
    { id: "goose", name: "الأوز", aliases: ["وز"] },
    { id: "turkey", name: "الديك الرومي", aliases: ["رومي"] },
  ]),
  ...group("أسماك المزارع", "forbidden", "never", "ممنوعة تماماً. المسموح أسماك البحر فقط.", [
    { id: "tilapia", name: "البلطي", aliases: ["سمك"] },
    { id: "mullet", name: "البوري", aliases: ["سمك"] },
    { id: "catfish", name: "القراميط", aliases: ["قرموط", "سمك"] },
  ]),
  ...group("البقوليات", "forbidden", "never", "ممنوعة تماماً وتُبطل النظام.", [
    { id: "fava", name: "الفول", aliases: ["فول مدمس"] },
    { id: "falafel", name: "الفلافل (الطعمية)", aliases: ["طعمية", "فلافل"] },
    { id: "lentils", name: "العدس" },
    { id: "chickpeas", name: "الحمص" },
    { id: "beans", name: "الفاصوليا" },
    { id: "black-eyed-peas", name: "اللوبيا" },
    { id: "peas", name: "البسلة", aliases: ["بازلاء"] },
  ]),
  ...group("الخضروات النيئة والورقيات", "forbidden", "never", "ممنوعة تماماً وتُبطل النظام.", [
    { id: "tomato", name: "الطماطم", aliases: ["بندورة", "صلصة"] },
    { id: "cucumber", name: "الخيار", aliases: ["سلطة"] },
    { id: "onion", name: "البصل" },
    { id: "garlic", name: "الثوم" },
    { id: "arugula", name: "الجرجير", aliases: ["سلطة"] },
    { id: "lettuce", name: "الخس", aliases: ["سلطة"] },
    { id: "spinach", name: "السبانخ" },
    { id: "molokhia", name: "الملوخية" },
    { id: "broccoli", name: "البروكلي" },
    { id: "cauliflower", name: "القرنبيط" },
  ]),
  ...group("الفواكه الممنوعة", "forbidden", "never", "ممنوعة تماماً.", [
    { id: "watermelon", name: "البطيخ" },
    { id: "cantaloupe", name: "الشمام (الكانتلوب)", aliases: ["كانتلوب", "شمام"] },
    { id: "orange", name: "البرتقال", aliases: ["حمضيات"] },
    { id: "tangerine", name: "اليوسفي", aliases: ["حمضيات", "يوسف افندي"] },
    { id: "lemon", name: "الليمون", aliases: ["حمضيات", "لمون"] },
  ]),
  ...group("المشروبات الممنوعة", "forbidden", "never", "ممنوعة تماماً.", [
    { id: "black-tea", name: "الشاي الأحمر (الأسود)", aliases: ["شاي", "شاي احمر"] },
    { id: "soda", name: "المياه الغازية والصودا", aliases: ["كولا", "بيبسي", "مشروب غازي"] },
    { id: "fresh-juice", name: "العصائر الفريش الطازجة", aliases: ["عصير", "فريش"] },
    { id: "anise", name: "اليانسون", aliases: ["أعشاب", "ينسون"] },
    { id: "mint", name: "النعناع", aliases: ["أعشاب", "نعناع"] },
  ]),
  ...group("الزيوت والدهون الممنوعة", "forbidden", "never", "ممنوعة تماماً.", [
    { id: "hydrogenated-oil", name: "الزيوت النباتية المهدرجة", aliases: ["زيت"] },
    { id: "margarine", name: "السمن الصناعي", aliases: ["سمنة", "مارجرين"] },
  ]),
];

export const FOODS_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]));

/** Normalizes Arabic text so search ignores hamza forms, taa marbuta, diacritics and "ال". */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/(^|\s)ال/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export type StatusFilter = "all" | FoodStatus;

export function searchFoods(query: string, filter: StatusFilter = "all", foods: Food[] = FOODS): Food[] {
  const q = normalizeArabic(query);
  return foods.filter((food) => {
    if (filter !== "all" && food.status !== filter) return false;
    if (!q) return true;
    const haystack = normalizeArabic([food.name, food.category, ...(food.aliases ?? [])].join(" "));
    return haystack.includes(q);
  });
}

export interface MealCheckResult {
  compatible: boolean;
  forbidden: Food[];
  limited: Food[];
  staples: Food[];
}

export function checkMeal(ids: string[]): MealCheckResult {
  const items = ids.map((id) => FOODS_BY_ID[id]).filter((f): f is Food => Boolean(f));
  const forbidden = items.filter((f) => f.status === "forbidden");
  return {
    compatible: items.length > 0 && forbidden.length === 0,
    forbidden,
    limited: items.filter((f) => f.status === "limited"),
    staples: items.filter((f) => f.status === "staple"),
  };
}
