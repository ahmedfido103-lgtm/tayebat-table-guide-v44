import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Leaf, Search, SearchX, Sparkles, X } from "lucide-react";
import { FOODS, searchFoods, type Food, type StatusFilter } from "@/data/foods";
import { FoodCard } from "@/components/tayebat/food-card";
import { FoodDrawer } from "@/components/tayebat/food-drawer";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "دليل الطيبات التفاعلي | ابحث عن أي صنف" },
      {
        name: "description",
        content: "ابحث فوراً عن أي طعام واعرف حالته في نظام الطيبات: أساسي يومي، مسموح بتكرار محدد، أو ممنوع تماماً.",
      },
      { property: "og:title", content: "دليل الطيبات التفاعلي" },
      { property: "og:description", content: "ابحث عن أي صنف واعرف هل هو مسموح أم ممنوع ومعدل تكراره." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FILTERS: { value: StatusFilter; label: string; active: string }[] = [
  { value: "all", label: "الكل", active: "bg-foreground text-background border-foreground" },
  { value: "staple", label: "أساسي يومي", active: "bg-gold text-gold-foreground border-gold" },
  { value: "limited", label: "مسموح بتكرار محدد", active: "bg-allowed text-allowed-foreground border-allowed" },
  { value: "forbidden", label: "ممنوع تماماً", active: "bg-forbidden text-forbidden-foreground border-forbidden" },
];

function Index() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [selected, setSelected] = useState<Food | null>(null);

  const results = useMemo(() => searchFoods(query, filter), [query, filter]);
  const counts = useMemo(
    () => ({
      all: FOODS.length,
      staple: FOODS.filter((f) => f.status === "staple").length,
      limited: FOODS.filter((f) => f.status === "limited").length,
      forbidden: FOODS.filter((f) => f.status === "forbidden").length,
    }),
    [],
  );

  return (
    <>
      <section className="bg-hero relative overflow-hidden px-4 pb-6 pt-8 text-primary-foreground sm:mt-3 sm:rounded-3xl">
        <div className="pattern-dots pointer-events-none absolute inset-0" />
        <div className="relative">
          <p className="flex items-center gap-1.5 text-xs font-medium opacity-90">
            <Leaf className="size-3.5" /> نظام الطيبات
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold">دليل الطيبات التفاعلي</h1>
          <p className="mt-1 text-sm opacity-90">اكتب اسم أي صنف لتعرف حالته ومعدل تكراره.</p>

          <label className="relative mt-5 block">
            <span className="sr-only">ابحث عن صنف</span>
            <Search className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث: أرز، فراخ، جبنة، تمر..."
              className="h-14 w-full rounded-2xl border-0 bg-card pl-12 pr-12 text-base text-foreground shadow-soft outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-gold [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="مسح البحث"
                className="absolute left-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-muted text-muted-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
        </div>
      </section>

      <div className="sticky top-[var(--app-top-inset)] z-20 flex flex-wrap gap-2 bg-background/95 px-4 py-3 backdrop-blur">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            aria-pressed={filter === f.value}
            className={cn(
              "flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-2 text-sm font-medium transition-colors",
              filter === f.value ? f.active : "text-muted-foreground",
            )}
          >
            {f.label}
            <span className="text-xs opacity-70">{counts[f.value]}</span>
          </button>
        ))}
      </div>

      <section className="px-4">
        <Link
          to="/meals"
          className="mb-4 flex items-center gap-3 rounded-2xl border border-gold/50 bg-gold-soft p-3 text-gold-foreground"
        >
          <span className="bg-gold-gradient grid size-10 shrink-0 place-items-center rounded-xl text-gold-foreground">
            <Sparkles className="size-5" />
          </span>
          <span className="flex-1">
            <span className="block font-display font-semibold">حاسبة فحص الوجبة</span>
            <span className="block text-xs opacity-80">اختر مكونات وجبتك واعرف هل هي متوافقة مع النظام</span>
          </span>
        </Link>

        <p className="mb-2 text-xs text-muted-foreground">{results.length} صنف</p>
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
            <SearchX className="size-8" />
            <p>لا توجد نتائج مطابقة. جرّب اسماً آخر أو غيّر الفلتر.</p>
          </div>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {results.map((food, i) => (
              <li key={food.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 12) * 20}ms` }}>
                <FoodCard food={food} onSelect={setSelected} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <FoodDrawer food={selected} onClose={() => setSelected(null)} />
    </>
  );
}
