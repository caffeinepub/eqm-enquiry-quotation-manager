import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Printer, Table2 } from "lucide-react";
import { useState } from "react";
import type { EnquiryRecord, PrintFormatRecord } from "../backend.d";
import { ALL_COLUMNS, COLUMN_LABELS, getFieldValue } from "../utils/helpers";

const BOM = "\uFEFF";

type PrintScope = "row" | "date" | "all";

interface PrintDialogProps {
  open: boolean;
  onClose: () => void;
  record: EnquiryRecord | null;
  enquiries: EnquiryRecord[];
  formats: PrintFormatRecord[];
}

export default function PrintDialog({
  open,
  onClose,
  record,
  enquiries,
  formats,
}: PrintDialogProps) {
  const [selectedCols, setSelectedCols] = useState<string[]>(ALL_COLUMNS);
  const [selectedFormat, setSelectedFormat] = useState<string>("custom");
  const [scope, setScope] = useState<PrintScope>("row");
  const [dateFilter, setDateFilter] = useState<string>("");

  const toggleCol = (col: string) => {
    setSelectedCols((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  };

  const applyFormat = (formatId: string) => {
    setSelectedFormat(formatId);
    if (formatId === "custom") return;
    if (formatId === "all") {
      setSelectedCols(ALL_COLUMNS);
      return;
    }
    const fmt = formats.find((f) => String(f.id) === formatId);
    if (fmt) setSelectedCols(fmt.columns);
  };

  const getScopedRecords = (): EnquiryRecord[] => {
    if (scope === "row") return record ? [record] : [];
    if (scope === "date") {
      if (!dateFilter) return [];
      return enquiries.filter((e) => e.eDate === dateFilter);
    }
    return enquiries;
  };

  const escapeCSV = (val: string): string => {
    if (val.includes(",") || val.includes('"') || val.includes("\n")) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  };

  const handleDownloadCSV = () => {
    const records = getScopedRecords();
    if (records.length === 0) return;

    const cols = selectedCols.filter((c) => ALL_COLUMNS.includes(c));
    const header = cols.map((c) => escapeCSV(COLUMN_LABELS[c] ?? c)).join(",");
    const rows = records.map((r) =>
      cols
        .map((c) =>
          escapeCSV(getFieldValue(r as unknown as Record<string, unknown>, c)),
        )
        .join(","),
    );

    const csvContent = `${BOM}${[header, ...rows].join("\n")}`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    const scopeLabel =
      scope === "row"
        ? `row_${record?.eNo}`
        : scope === "date"
          ? `date_${dateFilter}`
          : "all";
    a.href = url;
    a.download = `enquiries_${scopeLabel}_${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onClose();
  };

  const handlePrintTable = () => {
    const records = getScopedRecords();
    if (records.length === 0) return;

    const cols = selectedCols.filter((c) => ALL_COLUMNS.includes(c));
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    let tableBody = "";
    if (scope === "row" && record) {
      // Vertical key-value layout for single row
      tableBody = `
        <table class="kv-table">
          <tbody>
            ${cols
              .map(
                (col) => `
              <tr>
                <th>${COLUMN_LABELS[col] ?? col}</th>
                <td>${getFieldValue(record as unknown as Record<string, unknown>, col)}</td>
              </tr>
            `,
              )
              .join("")}
          </tbody>
        </table>
      `;
    } else {
      // Horizontal table layout for multi-record
      const headerRow = cols
        .map((c) => `<th>${COLUMN_LABELS[c] ?? c}</th>`)
        .join("");
      const dataRows = records
        .map(
          (r) =>
            `<tr>${cols.map((c) => `<td>${getFieldValue(r as unknown as Record<string, unknown>, c)}</td>`).join("")}</tr>`,
        )
        .join("");
      tableBody = `
        <table class="data-table">
          <thead><tr>${headerRow}</tr></thead>
          <tbody>${dataRows}</tbody>
        </table>
      `;
    }

    const scopeTitle =
      scope === "row"
        ? `Enquiry #${record?.eNo} \u2014 ${record?.companyName}`
        : scope === "date"
          ? `Enquiries for ${dateFilter} (${records.length} records)`
          : `All Enquiries (${records.length} records)`;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${scopeTitle}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 20px; color: #1e293b; font-size: 11px; }
            .header { margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #1e293b; }
            .header h1 { font-size: 16px; font-weight: 700; margin: 0 0 4px; }
            .header p { font-size: 10px; color: #64748b; margin: 0; }
            /* Key-value table */
            .kv-table { width: 100%; border-collapse: collapse; }
            .kv-table th { width: 35%; background: #f1f5f9; padding: 7px 10px; text-align: left; font-size: 10px; border-bottom: 1px solid #e2e8f0; font-weight: 600; }
            .kv-table td { padding: 7px 10px; font-size: 11px; border-bottom: 1px solid #e2e8f0; }
            /* Data table */
            .data-table { width: 100%; border-collapse: collapse; }
            .data-table th { background: #1e293b; color: #fff; padding: 6px 8px; text-align: left; font-size: 9px; font-weight: 600; white-space: nowrap; }
            .data-table td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; font-size: 10px; white-space: nowrap; }
            .data-table tr:nth-child(even) td { background: #f8fafc; }
            @media print {
              @page { margin: 12mm; size: landscape; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${scopeTitle}</h1>
            <p>Printed on ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}</p>
          </div>
          ${tableBody}
          <script>window.onload=()=>{ window.print(); window.onafterprint=()=>window.close(); }<\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
    onClose();
  };

  const scopedCount = getScopedRecords().length;
  const canPrint = selectedCols.length > 0 && scopedCount > 0;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="print.dialog"
        className="max-w-xl max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Printer size={18} /> Print / Export Enquiries
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Print Scope */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Print Scope
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  {
                    value: "row",
                    label: "This Row",
                    sub: record ? `#${record.eNo}` : "\u2014",
                  },
                  { value: "date", label: "By Date", sub: "Pick a date" },
                  {
                    value: "all",
                    label: "Whole Table",
                    sub: `${enquiries.length} records`,
                  },
                ] as { value: PrintScope; label: string; sub: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  data-ocid={`print.scope_${opt.value}.button`}
                  onClick={() => setScope(opt.value)}
                  className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-colors ${
                    scope === opt.value
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:bg-accent"
                  }`}
                >
                  <span className="text-sm font-semibold">{opt.label}</span>
                  <span
                    className={`text-xs mt-0.5 ${
                      scope === opt.value
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {opt.sub}
                  </span>
                </button>
              ))}
            </div>

            {/* Date picker for "By Date" */}
            {scope === "date" && (
              <div className="mt-2 flex items-center gap-2">
                <Label className="text-sm shrink-0">Select date:</Label>
                <Input
                  type="date"
                  data-ocid="print.date.input"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="flex-1"
                />
                {dateFilter && (
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {scopedCount} record{scopedCount !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Format selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Quick Format
            </Label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyFormat("all")}
                data-ocid="print.select_all.button"
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  selectedFormat === "all"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:bg-accent"
                }`}
              >
                All Columns
              </button>
              {formats.map((fmt) => (
                <button
                  type="button"
                  key={String(fmt.id)}
                  onClick={() => applyFormat(String(fmt.id))}
                  data-ocid="print.format.button"
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    selectedFormat === String(fmt.id)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:bg-accent"
                  }`}
                >
                  {fmt.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => applyFormat("custom")}
                data-ocid="print.custom.button"
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  selectedFormat === "custom"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background border-border hover:bg-accent"
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {/* Column checklist */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Select Columns
            </Label>
            <div className="border border-border rounded-lg p-3 grid grid-cols-2 gap-2">
              {ALL_COLUMNS.map((col) => (
                <div
                  key={col}
                  className="flex items-center gap-2 cursor-pointer text-sm hover:text-primary transition-colors"
                >
                  <Checkbox
                    id={`print-col-${col}`}
                    checked={selectedCols.includes(col)}
                    onCheckedChange={() => toggleCol(col)}
                    data-ocid="print.column.checkbox"
                  />
                  <label
                    htmlFor={`print-col-${col}`}
                    className="truncate cursor-pointer"
                  >
                    {COLUMN_LABELS[col]}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="pt-2 flex-wrap gap-2">
          <Button
            variant="outline"
            data-ocid="print.cancel_button"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            data-ocid="print.csv.button"
            onClick={handleDownloadCSV}
            disabled={!canPrint}
          >
            <Download size={16} className="mr-2" />
            Download CSV
          </Button>
          <Button
            data-ocid="print.confirm_button"
            onClick={handlePrintTable}
            disabled={!canPrint}
          >
            <Table2 size={16} className="mr-2" />
            Print Table
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
