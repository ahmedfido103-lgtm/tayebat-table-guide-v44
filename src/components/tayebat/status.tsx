import { Ban, CheckCircle2, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_LABEL, type FoodStatus } from "@/data/foods";

export const STATUS_STYLES: Record<FoodStatus, { chip: string; dot: string; card: string }> = {
  staple: {
    chip: "bg-gold-soft text-gold-foreground border-gold/50",
    dot: "bg-gold",
    card: "border-gold/40 hover:border-gold",
  },
  limited: {
    chip: "bg-allowed-soft text-allowed border-allowed/30",
    dot: "bg-allowed",
    card: "border-allowed/20 hover:border-allowed/60",
  },
  forbidden: {
    chip: "bg-forbidden-soft text-forbidden border-forbidden/30",
    dot: "bg-forbidden",
    card: "border-forbidden/20 hover:border-forbidden/60",
  },
};

export function StatusIcon({ status, className }: { status: FoodStatus; className?: string }) {
  if (status === "staple") return <Star className={cn("text-gold-deep", className)} />;
  if (status === "limited") return <CheckCircle2 className={cn("text-allowed", className)} />;
  return <Ban className={cn("text-forbidden", className)} />;
}

export function StatusBadge({ status, className }: { status: FoodStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        STATUS_STYLES[status].chip,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", STATUS_STYLES[status].dot)} />
      {STATUS_LABEL[status]}
    </span>
  );
}
