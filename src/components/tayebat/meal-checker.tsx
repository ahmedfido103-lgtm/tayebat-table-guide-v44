import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Plus, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FOODS_BY_ID, FREQUENCY_LABEL, checkMeal, searchFoods } from "@/data/foods";
import { STATUS_STYLES } from "./status";
import { cn } from "@/lib/utils";

export function MealChecker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const options = useMemo(() => searchFoods(query).filter((f) => !selected.includes(f.id)), [query, selected]);
  const result = useMemo(() => checkMeal(selected), [selected]);

  const add = (id: string) => {
    onChange([...selected, id]);
    setQuery("");
  };
  const remove = (id: string) => onChange(selected.filter((x) => x !== id));

  return (
    <section className="rounded-3xl border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">حاسبة فحص الوجبة</h2>
        {selected.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => onChange([])} className="text-muted-foreground">
            <RotateCcw /> مسح
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">أضف مكونات وجبتك واحداً تلو الآخر.</p>

      <div className="mt-3 flex min-h-12 flex-wrap gap-2 rounded-2xl bg-muted p-2">
        {selected.length === 0 && <p className="self-center px-2 text-sm text-muted-foreground">لم تضف أي مكون بعد</p>}
        {selected.map((id) => {
          const food = FOODS_BY_ID[id];
          if (!food) return null;
          return (
            <span
              key={id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border py-1 pl-1 pr-3 text-sm",
                STATUS_STYLES[food.status].chip,
              )}
            >
              {food.name}
              <button
                type="button"
                onClick={() => remove(id)}
                aria-label={`إزالة ${food.name}`}
                className="grid size-6 place-items-center rounded-full hover:bg-card"
              >
                <X className="size-3.5" />
              </button>
            </span>
          );
        })}
      </div>

      <label className="relative mt-3 block">
        <span className="sr-only">ابحث عن مكون لإضافته</span>
        <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن مكون لإضافته..."
          className="h-11 w-full rounded-xl border bg-background pr-10 pl-3 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
      </label>
      {query && (
        <ul className="mt-2 max-h-56 overflow-y-auto rounded-xl border">
          {options.length === 0 && <li className="p-3 text-sm text-muted-foreground">لا توجد نتائج</li>}
          {options.slice(0, 20).map((f) => (
            <li key={f.id} className="border-b last:border-b-0">
              <button
                type="button"
                onClick={() => add(f.id)}
                className="flex w-full items-center gap-2 px-3 py-2.5 text-right text-sm hover:bg-muted"
              >
                <span className={cn("size-2 rounded-full", STATUS_STYLES[f.status].dot)} />
                <span className="flex-1">{f.name}</span>
                <Plus className="size-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected.length > 0 && (
        <div
          role="status"
          className={cn(
            "animate-rise mt-4 rounded-2xl border p-4",
            result.compatible ? "border-allowed/40 bg-allowed-soft" : "border-forbidden/40 bg-forbidden-soft",
          )}
        >
          {result.compatible ? (
            <p className="flex items-center gap-2 font-display font-semibold text-allowed">
              <CheckCircle2 className="size-5" /> الوجبة متوافقة مع النظام
            </p>
          ) : (
            <>
              <p className="flex items-center gap-2 font-display font-semibold text-forbidden">
                <AlertTriangle className="size-5" /> الوجبة تحتوي على ممنوعات
              </p>
              <ul className="mt-2 space-y-1 text-sm">
                {result.forbidden.map((f) => (
                  <li key={f.id}>• {f.name}: {f.note}</li>
                ))}
              </ul>
            </>
          )}
          {result.limited.length > 0 && (
            <div className="mt-3 border-t border-current/10 pt-3 text-sm">
              <p className="mb-1 font-medium">تذكير بمعدل التكرار:</p>
              <ul className="space-y-1 text-muted-foreground">
                {result.limited.map((f) => (
                  <li key={f.id}>
                    • {f.name}: {FREQUENCY_LABEL[f.frequency]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-3 text-xs text-muted-foreground">تذكّر: كُل عند الجوع الحقيقي فقط وتوقف قبل الشبع.</p>
        </div>
      )}
    </section>
  );
}
