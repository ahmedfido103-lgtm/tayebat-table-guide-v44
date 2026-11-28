import { CalendarClock, Info, Tag } from "lucide-react";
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
import { FREQUENCY_LABEL, type Food } from "@/data/foods";
import { StatusBadge, StatusIcon } from "./status";
import { cn } from "@/lib/utils";

export function FoodDrawer({ food, onClose }: { food: Food | null; onClose: () => void }) {
  return (
    <Drawer open={Boolean(food)} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent dir="rtl" className="mx-auto max-w-lg">
        {food && (
          <>
            <DrawerHeader className="text-right sm:text-right">
              {food.image && (
                <img
                  src={food.image}
                  alt={food.name}
                  className="mb-3 aspect-[16/9] w-full rounded-2xl object-cover"
                />
              )}
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-2xl",
                    food.status === "staple" && "bg-gold-soft",
                    food.status === "limited" && "bg-allowed-soft",
                    food.status === "forbidden" && "bg-forbidden-soft",
                  )}
                >
                  <StatusIcon status={food.status} className="size-6" />
                </div>
                <div className="space-y-1.5">
                  <DrawerTitle className="font-display text-xl leading-snug">{food.name}</DrawerTitle>
                  <StatusBadge status={food.status} />
                </div>
              </div>
              <DrawerDescription className="sr-only">تفاصيل الصنف ومعدل التكرار المسموح</DrawerDescription>
            </DrawerHeader>

            <dl className="grid gap-3 px-4">
              <Row icon={<Tag className="size-4" />} label="الفئة" value={food.category} />
              <Row
                icon={<CalendarClock className="size-4" />}
                label="معدل التكرار"
                value={FREQUENCY_LABEL[food.frequency]}
                valueClassName={cn(
                  "font-display font-semibold",
                  food.status === "staple" && "text-gold-deep",
                  food.status === "limited" && "text-allowed",
                  food.status === "forbidden" && "text-forbidden",
                )}
              />
              <div className="rounded-2xl bg-muted p-4">
                <dt className="mb-1 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Info className="size-4" /> ملاحظة
                </dt>
                <dd className="leading-relaxed">{food.note}</dd>
              </div>
            </dl>

            <DrawerFooter>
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

function Row({
  icon,
  label,
  value,
  valueClassName,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border bg-card px-4 py-3">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon} {label}
      </dt>
      <dd className={cn("text-left", valueClassName)}>{value}</dd>
    </div>
  );
}
