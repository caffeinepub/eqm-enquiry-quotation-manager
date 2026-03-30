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
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare, Columns, Pencil, Plus, Trash2 } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { PrintFormatRecord } from "../backend.d";
import {
  useAllPrintFormats,
  useCreatePrintFormat,
  useDeletePrintFormat,
  useUpdatePrintFormat,
} from "../hooks/useQueries";
import { ALL_COLUMNS, COLUMN_LABELS } from "../utils/helpers";

type FormatForm = { name: string; columns: string[] };

const defaultForm: FormatForm = { name: "", columns: ALL_COLUMNS.slice(0, 10) };

export default function PrintFormats() {
  const { data: formats = [], isLoading } = useAllPrintFormats();
  const createMutation = useCreatePrintFormat();
  const updateMutation = useUpdatePrintFormat();
  const deleteMutation = useDeletePrintFormat();

  const [modalOpen, setModalOpen] = useState(false);
  const [editFormat, setEditFormat] = useState<PrintFormatRecord | null>(null);
  const [form, setForm] = useState<FormatForm>(defaultForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const openCreate = () => {
    setEditFormat(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEdit = (fmt: PrintFormatRecord) => {
    setEditFormat(fmt);
    setForm({ name: fmt.name, columns: [...fmt.columns] });
    setModalOpen(true);
  };

  const toggleColumn = (col: string) => {
    setForm((prev) => ({
      ...prev,
      columns: prev.columns.includes(col)
        ? prev.columns.filter((c) => c !== col)
        : [...prev.columns, col],
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Format name is required");
      return;
    }
    if (form.columns.length === 0) {
      toast.error("Select at least one column");
      return;
    }
    const record: PrintFormatRecord = {
      id: editFormat ? editFormat.id : BigInt(Date.now()),
      name: form.name.trim(),
      columns: form.columns,
      createdAt: editFormat ? editFormat.createdAt : BigInt(Date.now()),
    };
    try {
      if (editFormat) {
        await updateMutation.mutateAsync({ id: editFormat.id, format: record });
        toast.success("Print format updated");
      } else {
        await createMutation.mutateAsync(record);
        toast.success("Print format created");
      }
      setModalOpen(false);
    } catch {
      toast.error("Failed to save format");
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success("Print format deleted");
    } catch {
      toast.error("Failed to delete format");
    } finally {
      setDeleteId(null);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Print Formats
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage saved column presets for printing
          </p>
        </div>
        <Button
          data-ocid="print_format.add.primary_button"
          onClick={openCreate}
          className="gap-2"
        >
          <Plus size={16} /> New Format
        </Button>
      </div>

      {isLoading ? (
        <div
          data-ocid="print_format.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-xl" />
          ))}
        </div>
      ) : formats.length === 0 ? (
        <div
          data-ocid="print_format.empty_state"
          className="bg-card border border-border rounded-xl p-12 text-center"
        >
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Columns size={26} className="text-slate-500" />
          </div>
          <p className="font-display font-semibold text-foreground">
            No print formats yet
          </p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Create reusable column presets for printing quotations
          </p>
          <Button onClick={openCreate} variant="outline" size="sm">
            Create First Format
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {formats.map((fmt, idx) => (
            <div
              key={String(fmt.id)}
              data-ocid={`print_format.item.${idx + 1}`}
              className="bg-card border border-border rounded-xl p-5 shadow-xs hover:shadow-card transition-shadow"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-semibold text-foreground truncate">
                    {fmt.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {fmt.columns.length} column
                    {fmt.columns.length !== 1 ? "s" : ""} selected
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    data-ocid={`print_format.edit_button.${idx + 1}`}
                    onClick={() => openEdit(fmt)}
                    className="p-1.5 rounded-md hover:bg-blue-50 hover:text-blue-600 text-muted-foreground transition-colors"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    data-ocid={`print_format.delete_button.${idx + 1}`}
                    onClick={() => setDeleteId(fmt.id)}
                    className="p-1.5 rounded-md hover:bg-red-50 hover:text-red-600 text-muted-foreground transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {fmt.columns.slice(0, 6).map((col) => (
                  <Badge
                    key={col}
                    variant="secondary"
                    className="text-xs px-1.5 py-0.5"
                  >
                    {COLUMN_LABELS[col] ?? col}
                  </Badge>
                ))}
                {fmt.columns.length > 6 && (
                  <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                    +{fmt.columns.length - 6} more
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Format Editor Modal */}
      <Dialog open={modalOpen} onOpenChange={(o) => !o && setModalOpen(false)}>
        <DialogContent
          data-ocid="print_format.dialog"
          className="max-w-xl max-h-[85vh] overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <CheckSquare size={18} />
              {editFormat ? "Edit Print Format" : "New Print Format"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="formatName">Format Name *</Label>
              <Input
                id="formatName"
                data-ocid="print_format.name.input"
                placeholder="e.g. Format 1 — Basic, Format 2 — Full Details"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Select Columns
                </Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, columns: ALL_COLUMNS }))
                    }
                    className="text-xs text-primary hover:underline"
                  >
                    Select All
                  </button>
                  <span className="text-muted-foreground">·</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, columns: [] }))}
                    className="text-xs text-muted-foreground hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="border border-border rounded-lg p-3 grid grid-cols-2 gap-2">
                {ALL_COLUMNS.map((col) => (
                  <div
                    key={col}
                    className="flex items-center gap-2 text-sm py-0.5"
                  >
                    <Checkbox
                      id={`fmt-col-${col}`}
                      checked={form.columns.includes(col)}
                      onCheckedChange={() => toggleColumn(col)}
                      data-ocid="print_format.column.checkbox"
                    />
                    <label
                      htmlFor={`fmt-col-${col}`}
                      className="truncate cursor-pointer hover:text-primary transition-colors"
                    >
                      {COLUMN_LABELS[col]}
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {form.columns.length} of {ALL_COLUMNS.length} columns selected
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              data-ocid="print_format.cancel_button"
              onClick={() => setModalOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              data-ocid="print_format.submit_button"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving
                ? "Saving..."
                : editFormat
                  ? "Update Format"
                  : "Create Format"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={deleteId !== null}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="print_format.delete.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Print Format</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this print format. Are you sure?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="print_format.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="print_format.delete.confirm_button"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
