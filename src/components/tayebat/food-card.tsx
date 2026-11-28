import { ChevronLeft } from "lucide-react";
import { FREQUENCY_LABEL, type Food } from "@/data/foods";
import { STATUS_STYLES, StatusIcon } from "./status";
import { cn } from "@/lib/utils";

export function FoodCard({ food, onSelect }: { food: Food; onSelect: (food: Food) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(food)}
      className={cn(
        "group flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-right shadow-soft transition-all active:scale-[0.99]",
        STATUS_STYLES[food.status].card,
      )}
    >
      {food.image ? (
        <span className="relative shrink-0">
          <img
            src={food.image}
            alt={food.name}
            loading="lazy"
            className="size-12 rounded-xl object-cover"
          />
          <span className="absolute -bottom-1 -start-1 grid place-items-center rounded-full bg-card p-0.5">
            <StatusIcon status={food.status} className="size-4" />
          </span>
        </span>
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted">
          <StatusIcon status={food.status} className="size-5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{food.name}</p>
        <p className="truncate text-xs text-muted-foreground">{food.category}</p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium",
          STATUS_STYLES[food.status].chip,
        )}
      >
        {FREQUENCY_LABEL[food.frequency]}
      </span>
      <ChevronLeft className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5" />
    </button>
  );
}
