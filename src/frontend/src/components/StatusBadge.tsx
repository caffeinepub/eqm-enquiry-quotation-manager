import { cn } from "@/lib/utils";
import type { Status } from "../backend.d";
import { getStatusBadgeClass, getStatusLabel } from "../utils/helpers";

const STATUS_DOT_COLORS: Record<string, string> = {
  pending: "bg-amber-500",
  sent: "bg-blue-500",
  approved: "bg-emerald-500",
  rejected: "bg-red-500",
  followUp: "bg-orange-500",
};

export default function StatusBadge({ status }: { status: Status }) {
  const dotColor = STATUS_DOT_COLORS[status] ?? "bg-slate-400";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold",
        getStatusBadgeClass(status),
      )}
    >
      <span
        className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColor)}
      />
      {getStatusLabel(status)}
    </span>
  );
}
