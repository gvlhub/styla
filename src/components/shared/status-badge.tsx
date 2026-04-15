import { cn } from "@/lib/utils";

type StatusVariant =
  | "booked"
  | "confirmed"
  | "arrived"
  | "started"
  | "completed"
  | "cancelled"
  | "no_show"
  | "waiting"
  | "draft"
  | "refunded"
  | "unpaid"
  | "partially_paid"
  | "fully_paid";

const variantStyles: Record<StatusVariant, string> = {
  booked: "bg-violet-500/15 text-violet-400",
  confirmed: "bg-violet-500/15 text-violet-400",
  arrived: "bg-amber-500/15 text-amber-400",
  started: "bg-emerald-500/15 text-emerald-400",
  completed: "bg-emerald-500/15 text-emerald-400",
  cancelled: "bg-red-500/15 text-red-400",
  no_show: "bg-amber-500/15 text-amber-400",
  waiting: "bg-zinc-500/15 text-zinc-400",
  draft: "bg-zinc-500/15 text-zinc-400",
  refunded: "bg-orange-500/15 text-orange-400",
  unpaid: "bg-zinc-500/15 text-zinc-400",
  partially_paid: "bg-amber-500/15 text-amber-400",
  fully_paid: "bg-emerald-500/15 text-emerald-400",
};

const variantLabels: Record<StatusVariant, string> = {
  booked: "Prenotato",
  confirmed: "Confermato",
  arrived: "Arrivato",
  started: "Iniziato",
  completed: "Completato",
  cancelled: "Annullato",
  no_show: "Non presentato",
  waiting: "In attesa",
  draft: "Bozza",
  refunded: "Rimborsato",
  unpaid: "Non pagato",
  partially_paid: "Parz. pagato",
  fully_paid: "Pagato",
};

interface StatusBadgeProps {
  status: StatusVariant;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantStyles[status],
        className
      )}
    >
      {variantLabels[status]}
    </span>
  );
}
