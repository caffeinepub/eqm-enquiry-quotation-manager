import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle,
  Clock,
  FileText,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import { useMemo } from "react";
import { Status } from "../backend.d";
import type { EnquiryRecord } from "../backend.d";
import StatusBadge from "../components/StatusBadge";
import { useAllEnquiries } from "../hooks/useQueries";
import { formatDate, formatINR } from "../utils/helpers";

const STATUS_CONFIG = [
  {
    key: Status.pending,
    label: "Pending",
    icon: Clock,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-100",
    numColor: "text-amber-700",
    borderColor: "#d97706",
  },
  {
    key: Status.sent,
    label: "Sent",
    icon: Send,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-100",
    numColor: "text-blue-700",
    borderColor: "#2563eb",
  },
  {
    key: Status.approved,
    label: "Approved",
    icon: CheckCircle,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-100",
    numColor: "text-emerald-700",
    borderColor: "#059669",
  },
  {
    key: Status.rejected,
    label: "Rejected",
    icon: XCircle,
    iconColor: "text-red-600",
    iconBg: "bg-red-100",
    numColor: "text-red-700",
    borderColor: "#dc2626",
  },
  {
    key: Status.followUp,
    label: "Follow-Up",
    icon: RefreshCw,
    iconColor: "text-orange-600",
    iconBg: "bg-orange-100",
    numColor: "text-orange-700",
    borderColor: "#ea580c",
  },
];

const BAR_COLORS: Record<string, string> = {
  [Status.pending]: "#d97706",
  [Status.sent]: "#2563eb",
  [Status.approved]: "#059669",
  [Status.rejected]: "#dc2626",
  [Status.followUp]: "#ea580c",
};

export default function Dashboard() {
  const { data: enquiries = [], isLoading } = useAllEnquiries();

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of enquiries) {
      counts[e.status] = (counts[e.status] || 0) + 1;
    }
    return counts;
  }, [enquiries]);

  const recent = useMemo(
    () =>
      [...enquiries]
        .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
        .slice(0, 6),
    [enquiries],
  );

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="p-5 md:p-6 space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Overview
          </h2>
          <p className="text-muted-foreground text-sm mt-0.5">
            All enquiries and quotation statuses at a glance
          </p>
        </div>
        <p className="text-xs text-muted-foreground hidden sm:block mt-1 text-right">
          {today}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {/* Total */}
        <Card
          data-ocid="dashboard.total.card"
          className="col-span-2 sm:col-span-1 border shadow-xs hover:shadow-md transition-shadow duration-200 overflow-hidden"
          style={{ borderTop: "3px solid #6366f1" }}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Total
                </p>
                {isLoading ? (
                  <Skeleton
                    className="h-8 w-12 mt-1"
                    data-ocid="dashboard.loading_state"
                  />
                ) : (
                  <p className="text-3xl font-bold font-display text-foreground mt-0.5 leading-none">
                    {enquiries.length}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">enquiries</p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <FileText size={20} className="text-indigo-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        {STATUS_CONFIG.map(
          ({
            key,
            label,
            icon: Icon,
            iconColor,
            iconBg,
            numColor,
            borderColor,
          }) => {
            const count = stats[key] || 0;
            const pct =
              enquiries.length > 0
                ? Math.round((count / enquiries.length) * 100)
                : 0;
            return (
              <Card
                key={key}
                data-ocid={`dashboard.${key}.card`}
                className="border shadow-xs hover:shadow-md transition-shadow duration-200 overflow-hidden"
                style={{ borderTop: `3px solid ${borderColor}` }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {label}
                      </p>
                      {isLoading ? (
                        <Skeleton className="h-8 w-10 mt-1" />
                      ) : (
                        <p
                          className={`text-3xl font-bold font-display mt-0.5 leading-none ${numColor}`}
                        >
                          {count}
                        </p>
                      )}
                      {!isLoading && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {pct}% of total
                        </p>
                      )}
                    </div>
                    <div
                      className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon size={20} className={iconColor} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          },
        )}
      </div>

      {/* Chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Status Distribution */}
        <Card
          data-ocid="dashboard.chart.card"
          className="lg:col-span-2 border shadow-xs"
        >
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base">
              Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3.5">
                {STATUS_CONFIG.map(({ key, label }) => {
                  const count = stats[key] || 0;
                  const pct =
                    enquiries.length > 0 ? (count / enquiries.length) * 100 : 0;
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="font-medium text-foreground">
                          {label}
                        </span>
                        <span className="text-muted-foreground font-medium">
                          {count}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            background: BAR_COLORS[key],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                {enquiries.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No data yet
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Enquiries */}
        <Card
          data-ocid="dashboard.recent.card"
          className="lg:col-span-3 border shadow-xs"
        >
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-base">
                Recent Enquiries
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-primary h-7 px-2"
                data-ocid="dashboard.recent.view_all.button"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-0 pt-0">
            {isLoading ? (
              <div className="px-4 space-y-2 pb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-11 w-full" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div
                data-ocid="dashboard.recent.empty_state"
                className="px-4 py-8 text-center text-muted-foreground text-sm"
              >
                No enquiries yet. Create one to get started.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recent.map((e: EnquiryRecord, idx: number) => (
                  <div
                    key={String(e.eNo)}
                    data-ocid={`dashboard.recent.item.${idx + 1}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-accent/40 transition-colors duration-150"
                  >
                    <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md flex-shrink-0">
                      #{String(e.eNo)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {e.companyName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {e.quotationFor || "—"} · {formatINR(e.qtnAmtINR)}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <StatusBadge status={e.status} />
                      <span className="text-xs text-muted-foreground">
                        {formatDate(e.eDate)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
