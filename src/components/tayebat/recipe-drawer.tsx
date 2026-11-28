import { CalendarClock, ClipboardCheck, Clock, Heart } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { FOODS_BY_ID } from "@/data/foods";
import { MEAL_TYPE_LABEL, type Recipe } from "@/data/recipes";
import { STATUS_STYLES } from "./status";
import { cn } from "@/lib/utils";

export function RecipeDrawer({
  recipe,
  isFavorite,
  onToggleFavorite,
  onCheck,
  onClose,
}: {
  recipe: Recipe | null;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onCheck: (recipe: Recipe) => void;
  onClose: () => void;
}) {
  return (
    <Drawer open={Boolean(recipe)} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent dir="rtl" className="mx-auto max-h-[92vh] max-w-lg">
        {recipe && (
          <>
            <DrawerHeader className="text-right sm:text-right">
              {recipe.image && (
                <img
                  src={recipe.image}
                  alt={recipe.title}
                  className="mb-3 aspect-[16/9] w-full rounded-2xl object-cover"
                />
              )}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                    {MEAL_TYPE_LABEL[recipe.mealType]}
                  </span>
                  <DrawerTitle className="font-display text-xl leading-snug">{recipe.title}</DrawerTitle>
                </div>
                <FavoriteButton active={isFavorite} onClick={() => onToggleFavorite(recipe.id)} />
              </div>
              <DrawerDescription className="sr-only">المكونات وخطوات التحضير ومدة التجهيز</DrawerDescription>
              <div className="mt-2 flex flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-gold-foreground">
                  <Clock className="size-4" /> {recipe.prepMinutes} دقيقة تقريباً
                </span>
                {recipe.frequency && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-allowed-soft px-3 py-1 text-allowed">
                    <CalendarClock className="size-4" /> {recipe.frequency}
                  </span>
                )}
              </div>
            </DrawerHeader>

            <div className="space-y-5 overflow-y-auto px-4">
              <section>
                <h3 className="mb-2 font-display font-semibold">المكونات</h3>
                <ul className="space-y-2">
                  {recipe.ingredients.map((ing) => {
                    const food = ing.foodIds?.[0] ? FOODS_BY_ID[ing.foodIds[0]] : undefined;
                    return (
                      <li key={ing.text} className="flex items-start gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
                        <span
                          className={cn(
                            "mt-1.5 size-2 shrink-0 rounded-full",
                            food ? STATUS_STYLES[food.status].dot : "bg-muted-foreground/40",
                          )}
                        />
                        {ing.text}
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section>
                <h3 className="mb-2 font-display font-semibold">طريقة التحضير</h3>
                <ol className="space-y-3">
                  {recipe.steps.map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-display text-sm font-semibold text-primary-foreground">
                        {i + 1}
                      </span>
                      <p className="pt-0.5 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <DrawerFooter className="flex-row gap-2">
              <Button size="lg" className="flex-1 rounded-xl" onClick={() => onCheck(recipe)}>
                <ClipboardCheck /> افحص المكونات
              </Button>
              <DrawerClose asChild>
                <Button variant="outline" size="lg" className="rounded-xl">
                  إغلاق
                </Button>
              </DrawerClose>
            </DrawerFooter>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

export function FavoriteButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-pressed={active}
      aria-label={active ? "إزالة من المفضلة" : "أضف للمفضلة"}
      title={active ? "إزالة من المفضلة" : "أضف للمفضلة"}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border transition-colors",
        active ? "border-forbidden/40 bg-forbidden-soft text-forbidden" : "bg-card text-muted-foreground hover:text-forbidden",
      )}
    >
      <Heart className={cn("size-5", active && "fill-current")} />
    </button>
  );
}
