import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Clock, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type { EnquiryRecord } from "../backend.d";
import { Status } from "../backend.d";
import EnquiryModal from "../components/EnquiryModal";
import PrintDialog from "../components/PrintDialog";
import StatusBadge from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddEnquiryRemark,
  useAllEnquiries,
  useAllPrintFormats,
  useCreateEnquiry,
  useDeleteEnquiry,
  useEnquiryRemarks,
  useUpdateEnquiry,
  useUserName,
} from "../hooks/useQueries";
import {
  COLUMN_LABELS,
  formatDate,
  formatINR,
  getAmcLabel,
  getCustomerLabel,
  getFieldValue,
} from "../utils/helpers";

const FROZEN_COLS = ["eNo", "companyName"];

const ALL_TABLE_COLS = [
  "eNo",
  "eDate",
  "companyName",
  "yesNo",
  "quotationFor",
  "tcfRequired",
  "amcType",
  "customerType",
  "qtnNo",
  "sampleDetails",
  "qtnAmtINR",
  "qtnDate",
  "kindAttnTo",
  "emailId",
  "contactDetails",
  "refCategory",
  "fuDetails",
  "kao",
  "place",
  "location",
  "feederName",
  "status",
];

const COL_LABELS: Record<string, string> = {
  eNo: "E-No.",
  eDate: "E-Date",
  companyName: "Company Name",
  yesNo: "Yes/No",
  quotationFor: "Quotation For",
  tcfRequired: "TCF",
  amcType: "AMC Type",
  customerType: "Customer",
  qtnNo: "Qtn. No.",
  sampleDetails: "Sample Details",
  qtnAmtINR: "Qtn Amt (INR)",
  qtnDate: "Qtn Date",
  kindAttnTo: "Kind Attn. To",
  emailId: "Email",
  contactDetails: "Contact",
  refCategory: "Ref. Category",
  fuDetails: "FU Details",
  kao: "KAO",
  place: "Place",
  location: "Location",
  feederName: "Feeder Name",
  status: "Status",
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: Status.pending, label: "Pending" },
  { value: Status.sent, label: "Sent" },
  { value: Status.approved, label: "Approved" },
  { value: Status.rejected, label: "Rejected" },
  { value: Status.followUp, label: "Follow-up" },
];

function getCellValue(e: EnquiryRecord, col: string): string {
  switch (col) {
    case "eNo":
      return `#${e.eNo}`;
    case "eDate":
      return formatDate(e.eDate);
    case "companyName":
      return e.companyName;
    case "yesNo":
      return e.yesNo ? "Yes" : "No";
    case "quotationFor":
      return e.quotationFor;
    case "tcfRequired":
      return e.tcfRequired ? "Required" : "Not Req.";
    case "amcType":
      return getAmcLabel(e.amcType);
    case "customerType":
      return getCustomerLabel(e.customerType);
    case "qtnNo":
      return e.qtnNo;
    case "sampleDetails":
      return e.sampleDetails;
    case "qtnAmtINR":
      return formatINR(e.qtnAmtINR);
    case "qtnDate":
      return formatDate(e.qtnDate);
    case "kindAttnTo":
      return e.kindAttnTo;
    case "emailId":
      return e.emailId;
    case "contactDetails":
      return e.contactDetails;
    case "refCategory":
      return e.refCategory;
    case "fuDetails":
      return e.fuDetails;
    case "kao":
      return e.kao;
    case "place":
      return e.place;
    case "location":
      return e.location;
    case "feederName":
      return e.feederName;
    case "status":
      return e.status;
    default:
      return "-";
  }
}

function getRowClass(status: string): string {
  switch (status) {
    case Status.approved:
      return "bg-green-50 hover:bg-green-100";
    case Status.rejected:
      return "bg-red-50 hover:bg-red-100";
    case Status.pending:
      return "bg-yellow-50 hover:bg-yellow-100";
    case Status.sent:
      return "bg-blue-50 hover:bg-blue-100";
    case Status.followUp:
      return "bg-purple-50 hover:bg-purple-100";
    default:
      return "hover:bg-accent/30";
  }
}

function getRowBg(status: string): string {
  switch (status) {
    case Status.approved:
      return "#f0fdf4";
    case Status.rejected:
      return "#fef2f2";
    case Status.pending:
      return "#fefce8";
    case Status.sent:
      return "#eff6ff";
    case Status.followUp:
      return "#faf5ff";
    default:
      return "white";
  }
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts);
  if (ms === 0) return "—";
  const d = ms > 1e15 ? new Date(ms / 1_000_000) : new Date(ms);
  return d.toLocaleString();
}

function computeChangedFields(
  oldRecord: EnquiryRecord,
  newRecord: EnquiryRecord,
): string[] {
  const fields = Object.keys(COLUMN_LABELS) as (keyof EnquiryRecord)[];
  const changes: string[] = [];
  for (const field of fields) {
    const oldVal = getFieldValue(
      oldRecord as unknown as Record<string, unknown>,
      field,
    );
    const newVal = getFieldValue(
      newRecord as unknown as Record<string, unknown>,
      field,
    );
    if (oldVal !== newVal) {
      const label = COLUMN_LABELS[field] ?? field;
      changes.push(`${label}: ${oldVal} → ${newVal}`);
    }
  }
  return changes;
}

export default function Enquiries() {
  const { data: enquiries = [], isLoading } = useAllEnquiries();
  const { data: formats = [] } = useAllPrintFormats();
  const createMutation = useCreateEnquiry();
  const updateMutation = useUpdateEnquiry();
  const deleteMutation = useDeleteEnquiry();
  const addRemarkMutation = useAddEnquiryRemark();
  const userName = useUserName();
  const { identity } = useInternetIdentity();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<EnquiryRecord | null>(null);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);
  const [printRecord, setPrintRecord] = useState<EnquiryRecord | null>(null);
  const [historyEnquiryNo, setHistoryEnquiryNo] = useState<bigint | null>(null);

  const { data: existingRemarks = [] } = useEnquiryRemarks(
    editRecord?.eNo ?? null,
  );
  const { data: historyRemarks = [], isLoading: historyLoading } =
    useEnquiryRemarks(historyEnquiryNo);

  const filtered = useMemo(() => {
    let list = [...enquiries].sort(
      (a, b) => Number(b.createdAt) - Number(a.createdAt),
    );
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.companyName.toLowerCase().includes(q) ||
          String(e.eNo).includes(q) ||
          e.qtnNo.toLowerCase().includes(q),
      );
    }
    if (statusFilter !== "all") {
      list = list.filter((e) => e.status === statusFilter);
    }
    return list;
  }, [enquiries, search, statusFilter]);

  const nextENo = useMemo(() => {
    if (enquiries.length === 0) return BigInt(1);
    return BigInt(Math.max(...enquiries.map((e) => Number(e.eNo))) + 1);
  }, [enquiries]);

  useEffect(() => {
    if (enquiries.length === 0) return;
    const showStatusReminders = () => {
      const approved = enquiries.filter((e) => e.status === Status.approved);
      const rejected = enquiries.filter((e) => e.status === Status.rejected);
      if (approved.length > 0) {
        const names = approved.map((e) => e.companyName).join(", ");
        toast.success(
          `Reminder: ${approved.length} quotation(s) approved — ${names}`,
          { duration: 8000 },
        );
      }
      if (rejected.length > 0) {
        const names = rejected.map((e) => e.companyName).join(", ");
        toast.warning(
          `Reminder: ${rejected.length} quotation(s) rejected — ${names}`,
          { duration: 8000 },
        );
      }
    };
    const initialTimeout = setTimeout(showStatusReminders, 3000);
    const interval = setInterval(showStatusReminders, 300_000);
    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [enquiries]);

  const handleSave = async (record: EnquiryRecord, remarks: string) => {
    try {
      if (editRecord) {
        const changedFields = computeChangedFields(editRecord, record);
        await updateMutation.mutateAsync({ id: record.eNo, enquiry: record });
        if (remarks.trim()) {
          await addRemarkMutation.mutateAsync({
            enquiryNo: record.eNo,
            remark: remarks,
            userName,
            changedFields,
          });
        }
        toast.success("Enquiry updated successfully");
      } else {
        await createMutation.mutateAsync(record);
        toast.success("Enquiry created successfully");
      }
      setModalOpen(false);
      setEditRecord(null);
    } catch {
      toast.error("Failed to save enquiry");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success("Enquiry deleted");
    } catch {
      toast.error("Failed to delete enquiry");
    } finally {
      setDeleteId(null);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-5 md:p-6 space-y-4 animate-fade-in">
      {/* Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <Input
              data-ocid="enquiry.search_input"
              placeholder="Search companies, quotations..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            {/* Record count */}
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full font-medium">
              {filtered.length} record{filtered.length !== 1 ? "s" : ""}
            </span>
            <Button
              data-ocid="enquiry.add.primary_button"
              onClick={() => {
                if (!identity) {
                  toast.error("Please login to create enquiries");
                  return;
                }
                setEditRecord(null);
                setModalOpen(true);
              }}
              size="sm"
              className="gap-1.5 h-9"
            >
              <Plus size={15} /> New Enquiry
            </Button>
          </div>
        </div>

        {/* Status filter pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {STATUS_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              data-ocid={`enquiry.filter.${value}.tab`}
              onClick={() => setStatusFilter(value)}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-colors duration-150 border",
                statusFilter === value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-background text-muted-foreground border-border hover:bg-accent hover:text-foreground",
              )}
            >
              {label}
              {value !== "all" && (
                <span
                  className={cn(
                    "ml-1 font-bold",
                    statusFilter === value ? "opacity-80" : "opacity-60",
                  )}
                >
                  ({enquiries.filter((e) => e.status === value).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl shadow-xs overflow-hidden">
        {isLoading ? (
          <div data-ocid="enquiry.loading_state" className="p-4 space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div data-ocid="enquiry.empty_state" className="py-16 text-center">
            <div className="text-4xl mb-3">📋</div>
            <p className="font-display font-semibold text-foreground">
              No enquiries found
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {search || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first enquiry to get started"}
            </p>
          </div>
        ) : (
          <div
            className="overflow-x-auto"
            style={{ maxHeight: "calc(100vh - 300px)" }}
          >
            <table
              className="w-full text-sm border-collapse"
              style={{ minWidth: "1400px" }}
            >
              <thead className="sticky top-0 z-10">
                <tr style={{ background: "#1e293b" }}>
                  {/* Frozen: E-No */}
                  <th
                    className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-300 whitespace-nowrap"
                    style={{
                      position: "sticky",
                      left: 0,
                      minWidth: "72px",
                      background: "#1e293b",
                      zIndex: 2,
                      boxShadow: "2px 0 6px -2px rgba(0,0,0,0.18)",
                    }}
                  >
                    E-No.
                  </th>
                  {/* Frozen: Company Name */}
                  <th
                    className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-300 whitespace-nowrap"
                    style={{
                      position: "sticky",
                      left: "72px",
                      minWidth: "160px",
                      background: "#1e293b",
                      zIndex: 2,
                      boxShadow: "2px 0 8px -2px rgba(0,0,0,0.2)",
                    }}
                  >
                    Company Name
                  </th>
                  {/* Scrollable cols */}
                  {ALL_TABLE_COLS.filter((c) => !FROZEN_COLS.includes(c)).map(
                    (col) => (
                      <th
                        key={col}
                        className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-300 whitespace-nowrap"
                        style={{ background: "#1e293b" }}
                      >
                        {COL_LABELS[col]}
                      </th>
                    ),
                  )}
                  <th
                    className="text-left px-3 py-3 text-xs font-semibold uppercase tracking-wide text-slate-300 whitespace-nowrap"
                    style={{
                      position: "sticky",
                      right: 0,
                      background: "#1e293b",
                      zIndex: 2,
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e, idx) => {
                  const rowBg = getRowBg(e.status);
                  return (
                    <tr
                      key={String(e.eNo)}
                      data-ocid={`enquiry.item.${idx + 1}`}
                      className={`border-b border-border last:border-0 transition-colors group ${getRowClass(e.status)}`}
                    >
                      {/* Frozen: E-No */}
                      <td
                        className="px-3 py-2.5 font-mono text-xs font-bold text-primary whitespace-nowrap"
                        style={{
                          position: "sticky",
                          left: 0,
                          minWidth: "72px",
                          background: rowBg,
                          zIndex: 1,
                          boxShadow: "2px 0 6px -2px rgba(0,0,0,0.06)",
                        }}
                      >
                        <span className="bg-primary/10 px-1.5 py-0.5 rounded text-primary">
                          #{String(e.eNo)}
                        </span>
                      </td>
                      {/* Frozen: Company Name */}
                      <td
                        className="px-3 py-2.5 font-semibold whitespace-nowrap"
                        style={{
                          position: "sticky",
                          left: "72px",
                          minWidth: "160px",
                          background: rowBg,
                          zIndex: 1,
                          boxShadow: "2px 0 8px -2px rgba(0,0,0,0.08)",
                        }}
                      >
                        <span className="truncate block max-w-[150px]">
                          {e.companyName}
                        </span>
                      </td>
                      {/* Scrollable cols */}
                      {ALL_TABLE_COLS.filter(
                        (c) => !FROZEN_COLS.includes(c),
                      ).map((col) => (
                        <td key={col} className="px-3 py-2.5 whitespace-nowrap">
                          {col === "status" ? (
                            <StatusBadge status={e.status} />
                          ) : col === "qtnAmtINR" ? (
                            <span className="font-medium tabular-nums">
                              {formatINR(e.qtnAmtINR)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground truncate block max-w-[140px]">
                              {getCellValue(e, col) || "-"}
                            </span>
                          )}
                        </td>
                      ))}
                      {/* Actions — sticky right */}
                      <td
                        className="px-3 py-2.5 whitespace-nowrap"
                        style={{
                          position: "sticky",
                          right: 0,
                          background: rowBg,
                          zIndex: 1,
                        }}
                      >
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            data-ocid={`enquiry.edit_button.${idx + 1}`}
                            onClick={() => {
                              if (!identity) {
                                toast.error("Please login to edit enquiries");
                                return;
                              }
                              setEditRecord(e);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded-md hover:bg-blue-100 hover:text-blue-700 text-muted-foreground transition-colors duration-150"
                            title="Edit"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            data-ocid={`enquiry.delete_button.${idx + 1}`}
                            onClick={() => setDeleteId(e.eNo)}
                            className="p-1.5 rounded-md hover:bg-red-100 hover:text-red-700 text-muted-foreground transition-colors duration-150"
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                          <button
                            type="button"
                            data-ocid={`enquiry.print.button.${idx + 1}`}
                            onClick={() => setPrintRecord(e)}
                            className="p-1.5 rounded-md hover:bg-slate-100 hover:text-slate-700 text-muted-foreground transition-colors duration-150"
                            title="Print / Export"
                          >
                            <Printer size={13} />
                          </button>
                          <button
                            type="button"
                            data-ocid={`enquiry.history.button.${idx + 1}`}
                            onClick={() => setHistoryEnquiryNo(e.eNo)}
                            className="p-1.5 rounded-md hover:bg-amber-100 hover:text-amber-700 text-muted-foreground transition-colors duration-150"
                            title="View Edit History"
                          >
                            <Clock size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <EnquiryModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditRecord(null);
        }}
        onSave={handleSave}
        editRecord={editRecord}
        isLoading={isSaving}
        nextENo={nextENo}
        userName={userName}
        existingRemarks={existingRemarks}
      />

      <PrintDialog
        open={!!printRecord}
        onClose={() => setPrintRecord(null)}
        record={printRecord}
        enquiries={filtered}
        formats={formats}
      />

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="enquiry.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Enquiry</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete enquiry #{String(deleteId)}? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="enquiry.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="enquiry.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Audit Trail Dialog */}
      <Dialog
        open={historyEnquiryNo !== null}
        onOpenChange={(o) => !o && setHistoryEnquiryNo(null)}
      >
        <DialogContent
          data-ocid="enquiry.history.dialog"
          className="max-w-lg max-h-[80vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Clock size={17} />
              Edit History — #{String(historyEnquiryNo)}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {historyLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : historyRemarks.length === 0 ? (
              <div className="py-8 text-center">
                <Clock
                  size={32}
                  className="mx-auto mb-2 text-muted-foreground/40"
                />
                <p className="text-sm text-muted-foreground">
                  No edit history recorded.
                </p>
              </div>
            ) : (
              [...historyRemarks]
                .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
                .map((r) => (
                  <div
                    key={String(r.timestamp)}
                    className="bg-muted/40 rounded-lg px-4 py-3 space-y-2 border border-border"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-foreground">
                        {r.userName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(r.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80">{r.remark}</p>

                    {r.changedFields && r.changedFields.length > 0 && (
                      <>
                        <Separator className="my-1" />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Changed fields:
                          </p>
                          <ul className="space-y-0.5">
                            {r.changedFields.map((field) => {
                              const arrowIdx = field.indexOf(" → ");
                              const colonIdx = field.indexOf(": ");
                              const label =
                                colonIdx > -1
                                  ? field.slice(0, colonIdx)
                                  : field;
                              const rest =
                                colonIdx > -1 ? field.slice(colonIdx + 2) : "";
                              const oldVal =
                                arrowIdx > -1 && colonIdx > -1
                                  ? field.slice(colonIdx + 2, arrowIdx)
                                  : rest;
                              const newVal =
                                arrowIdx > -1 ? field.slice(arrowIdx + 3) : "";

                              return (
                                <li
                                  key={field}
                                  className="flex items-start gap-1.5 text-xs"
                                >
                                  <span className="text-muted-foreground mt-0.5">
                                    •
                                  </span>
                                  <span>
                                    <span className="font-semibold text-blue-600">
                                      {label}
                                    </span>
                                    {rest && (
                                      <span className="text-muted-foreground">
                                        {arrowIdx > -1 ? (
                                          <>
                                            : {oldVal}
                                            <span className="text-muted-foreground/60 mx-1">
                                              →
                                            </span>
                                            <span className="text-foreground font-medium">
                                              {newVal}
                                            </span>
                                          </>
                                        ) : (
                                          `: ${rest}`
                                        )}
                                      </span>
                                    )}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </>
                    )}
                  </div>
                ))
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="enquiry.history.close_button"
              onClick={() => setHistoryEnquiryNo(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
