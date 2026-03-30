import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, ChevronUp, Clock, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { EnquiryRecord, EnquiryRemark } from "../backend.d";
import { AmcType, CustomerType, Status } from "../backend.d";

type FormData = {
  eDate: string;
  companyName: string;
  yesNo: boolean;
  quotationFor: string;
  tcfRequired: boolean;
  amcType: AmcType;
  customerType: CustomerType;
  qtnNo: string;
  sampleDetails: string;
  qtnAmtINR: string;
  qtnDate: string;
  kindAttnTo: string;
  emailId: string;
  contactDetails: string;
  refCategory: string;
  fuDetails: string;
  kao: string;
  place: string;
  location: string;
  feederName: string;
  status: Status;
};

const defaultForm: FormData = {
  eDate: new Date().toISOString().split("T")[0],
  companyName: "",
  yesNo: true,
  quotationFor: "",
  tcfRequired: false,
  amcType: AmcType.regular,
  customerType: CustomerType.newCustomer,
  qtnNo: "",
  sampleDetails: "",
  qtnAmtINR: "",
  qtnDate: "",
  kindAttnTo: "",
  emailId: "",
  contactDetails: "",
  refCategory: "",
  fuDetails: "",
  kao: "",
  place: "",
  location: "",
  feederName: "",
  status: Status.pending,
};

function recordToForm(r: EnquiryRecord): FormData {
  return {
    eDate: r.eDate,
    companyName: r.companyName,
    yesNo: r.yesNo,
    quotationFor: r.quotationFor,
    tcfRequired: r.tcfRequired,
    amcType: r.amcType,
    customerType: r.customerType,
    qtnNo: r.qtnNo,
    sampleDetails: r.sampleDetails,
    qtnAmtINR: String(r.qtnAmtINR),
    qtnDate: r.qtnDate,
    kindAttnTo: r.kindAttnTo,
    emailId: r.emailId,
    contactDetails: r.contactDetails,
    refCategory: r.refCategory,
    fuDetails: r.fuDetails,
    kao: r.kao,
    place: r.place,
    location: r.location,
    feederName: r.feederName,
    status: r.status,
  };
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts);
  if (ms === 0) return "—";
  const d = ms > 1e15 ? new Date(ms / 1_000_000) : new Date(ms);
  return d.toLocaleString();
}

interface EnquiryModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: EnquiryRecord, remarks: string) => void;
  editRecord?: EnquiryRecord | null;
  isLoading?: boolean;
  nextENo: bigint;
  userName: string;
  existingRemarks?: EnquiryRemark[];
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="col-span-2 mt-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground border-b border-border pb-1.5">
        {children}
      </p>
    </div>
  );
}

export default function EnquiryModal({
  open,
  onClose,
  onSave,
  editRecord,
  isLoading,
  nextENo,
  existingRemarks = [],
}: EnquiryModalProps) {
  const [form, setForm] = useState<FormData>(
    editRecord ? recordToForm(editRecord) : defaultForm,
  );
  const [remarks, setRemarks] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: open prop used intentionally to reset form on dialog open/close
  useEffect(() => {
    setForm(editRecord ? recordToForm(editRecord) : defaultForm);
    setRemarks("");
    setHistoryOpen(false);
  }, [editRecord, open]);

  const isEditMode = !!editRecord;
  const canSubmit =
    !isLoading &&
    !!form.companyName &&
    !!form.eDate &&
    (!isEditMode || remarks.trim() !== "");

  const handleSubmit = () => {
    const record: EnquiryRecord = {
      eNo: editRecord ? editRecord.eNo : nextENo,
      eDate: form.eDate,
      companyName: form.companyName,
      yesNo: form.yesNo,
      quotationFor: form.quotationFor,
      tcfRequired: form.tcfRequired,
      amcType: form.amcType,
      customerType: form.customerType,
      qtnNo: form.qtnNo,
      sampleDetails: form.sampleDetails,
      qtnAmtINR: Number.parseFloat(form.qtnAmtINR) || 0,
      qtnDate: form.qtnDate,
      kindAttnTo: form.kindAttnTo,
      emailId: form.emailId,
      contactDetails: form.contactDetails,
      refCategory: form.refCategory,
      fuDetails: form.fuDetails,
      kao: form.kao,
      place: form.place,
      location: form.location,
      feederName: form.feederName,
      status: form.status,
      createdAt: editRecord ? editRecord.createdAt : BigInt(Date.now()),
      updatedAt: BigInt(Date.now()),
    };
    onSave(record, remarks);
  };

  const set = (
    key: keyof FormData,
    value: string | boolean | AmcType | CustomerType | Status,
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        data-ocid="enquiry.dialog"
        className="max-w-3xl max-h-[90vh] flex flex-col p-0"
      >
        {/* Sticky header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border flex-shrink-0">
          <DialogTitle className="font-display text-xl">
            {editRecord ? `Edit Enquiry #${editRecord.eNo}` : "New Enquiry"}
          </DialogTitle>
        </DialogHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-3">
            {/* ── Basic Information ── */}
            <SectionLabel>Basic Information</SectionLabel>

            <div className="space-y-1.5">
              <Label>E-No.</Label>
              <Input
                value={editRecord ? String(editRecord.eNo) : String(nextENo)}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eDate">E-Date *</Label>
              <Input
                id="eDate"
                data-ocid="enquiry.edate.input"
                type="date"
                value={form.eDate}
                onChange={(e) => set("eDate", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                data-ocid="enquiry.company_name.input"
                placeholder="Enter company name"
                value={form.companyName}
                onChange={(e) => set("companyName", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="yesno-switch">Yes / No</Label>
              <div className="flex items-center gap-3 pt-1">
                <Switch
                  id="yesno-switch"
                  data-ocid="enquiry.yesno.switch"
                  checked={form.yesNo}
                  onCheckedChange={(v) => set("yesNo", v)}
                />
                <span className="text-sm text-muted-foreground">
                  {form.yesNo ? "Yes" : "No"}
                </span>
              </div>
            </div>

            {/* ── Quotation Details ── */}
            <SectionLabel>Quotation Details</SectionLabel>

            <div className="space-y-1.5">
              <Label htmlFor="quotationFor">Quotation For</Label>
              <Input
                id="quotationFor"
                data-ocid="enquiry.quotation_for.input"
                placeholder="e.g. Annual Maintenance"
                value={form.quotationFor}
                onChange={(e) => set("quotationFor", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tcf-switch">TCF Required</Label>
              <div className="flex items-center gap-3 pt-1">
                <Switch
                  id="tcf-switch"
                  data-ocid="enquiry.tcf.switch"
                  checked={form.tcfRequired}
                  onCheckedChange={(v) => set("tcfRequired", v)}
                />
                <span className="text-sm text-muted-foreground">
                  {form.tcfRequired ? "Required" : "Not Required"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>AMC Type</Label>
              <Select
                value={form.amcType}
                onValueChange={(v) => set("amcType", v as AmcType)}
              >
                <SelectTrigger data-ocid="enquiry.amc_type.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={AmcType.amc}>AMC</SelectItem>
                  <SelectItem value={AmcType.regular}>Regular</SelectItem>
                  <SelectItem value={AmcType.miscellaneous}>
                    Miscellaneous
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Customer Type</Label>
              <Select
                value={form.customerType}
                onValueChange={(v) => set("customerType", v as CustomerType)}
              >
                <SelectTrigger data-ocid="enquiry.customer_type.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CustomerType.existing}>
                    Existing Customer
                  </SelectItem>
                  <SelectItem value={CustomerType.newCustomer}>
                    New Customer
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtnNo">Qtn. No.</Label>
              <Input
                id="qtnNo"
                data-ocid="enquiry.qtn_no.input"
                placeholder="e.g. QTN-2025-001"
                value={form.qtnNo}
                onChange={(e) => set("qtnNo", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtnAmtINR">Qtn Amt (INR)</Label>
              <Input
                id="qtnAmtINR"
                data-ocid="enquiry.qtn_amt.input"
                type="number"
                placeholder="0"
                value={form.qtnAmtINR}
                onChange={(e) => set("qtnAmtINR", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtnDate">Qtn Date</Label>
              <Input
                id="qtnDate"
                data-ocid="enquiry.qtn_date.input"
                type="date"
                value={form.qtnDate}
                onChange={(e) => set("qtnDate", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="sampleDetails">Sample Details</Label>
              <Textarea
                id="sampleDetails"
                data-ocid="enquiry.sample_details.textarea"
                placeholder="Describe sample details..."
                rows={2}
                value={form.sampleDetails}
                onChange={(e) => set("sampleDetails", e.target.value)}
              />
            </div>

            {/* ── Contact Information ── */}
            <SectionLabel>Contact Information</SectionLabel>

            <div className="space-y-1.5">
              <Label htmlFor="kindAttnTo">Kind Attn. To</Label>
              <Input
                id="kindAttnTo"
                data-ocid="enquiry.kind_attn.input"
                placeholder="Contact person name"
                value={form.kindAttnTo}
                onChange={(e) => set("kindAttnTo", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="emailId">Email ID</Label>
              <Input
                id="emailId"
                data-ocid="enquiry.email.input"
                type="email"
                placeholder="contact@company.com"
                value={form.emailId}
                onChange={(e) => set("emailId", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contactDetails">Contact Details</Label>
              <Input
                id="contactDetails"
                data-ocid="enquiry.contact.input"
                placeholder="Phone / other contacts"
                value={form.contactDetails}
                onChange={(e) => set("contactDetails", e.target.value)}
              />
            </div>

            {/* ── Classification ── */}
            <SectionLabel>Classification</SectionLabel>

            <div className="space-y-1.5">
              <Label htmlFor="refCategory">Ref. Category</Label>
              <Input
                id="refCategory"
                data-ocid="enquiry.ref_category.input"
                placeholder="Reference category"
                value={form.refCategory}
                onChange={(e) => set("refCategory", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="fuDetails">FU Details & Action Plan</Label>
              <Textarea
                id="fuDetails"
                data-ocid="enquiry.fu_details.textarea"
                placeholder="Follow-up details and action plan..."
                rows={2}
                value={form.fuDetails}
                onChange={(e) => set("fuDetails", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="kao">KAO</Label>
              <Input
                id="kao"
                data-ocid="enquiry.kao.input"
                placeholder="Key Account Officer"
                value={form.kao}
                onChange={(e) => set("kao", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="place">Place (Country/State/City/Zone)</Label>
              <Input
                id="place"
                data-ocid="enquiry.place.input"
                placeholder="e.g. India/Karnataka/Bangalore/KSPCB"
                value={form.place}
                onChange={(e) => set("place", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                data-ocid="enquiry.location.input"
                placeholder="Specific location"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="feederName">Feeder Name</Label>
              <Input
                id="feederName"
                data-ocid="enquiry.feeder_name.input"
                placeholder="Feeder / channel name"
                value={form.feederName}
                onChange={(e) => set("feederName", e.target.value)}
              />
            </div>

            {/* ── Status & Remarks ── */}
            <SectionLabel>Status &amp; Remarks</SectionLabel>

            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v as Status)}
              >
                <SelectTrigger data-ocid="enquiry.status.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={Status.pending}>Pending</SelectItem>
                  <SelectItem value={Status.sent}>Sent</SelectItem>
                  <SelectItem value={Status.approved}>Approved</SelectItem>
                  <SelectItem value={Status.rejected}>Rejected</SelectItem>
                  <SelectItem value={Status.followUp}>Follow-Up</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Remarks (edit mode only) */}
            {isEditMode && (
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="editRemarks" className="text-sm font-semibold">
                  Remarks *{" "}
                  <span className="text-xs text-muted-foreground font-normal">
                    (Required for audit trail)
                  </span>
                </Label>
                <Textarea
                  id="editRemarks"
                  data-ocid="enquiry.remarks.textarea"
                  placeholder="Enter reason for edit..."
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className={
                    remarks.trim() === ""
                      ? "border-destructive/50 focus-visible:ring-destructive/50"
                      : ""
                  }
                />
                {remarks.trim() === "" && (
                  <p className="text-xs text-destructive">
                    Remarks are required when editing a quotation.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Edit History collapsible */}
          {isEditMode && (
            <Collapsible
              open={historyOpen}
              onOpenChange={setHistoryOpen}
              className="border-t border-border pt-3 mt-4"
            >
              <CollapsibleTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors w-full text-left"
                >
                  <Clock size={15} />
                  Edit History ({existingRemarks.length})
                  {historyOpen ? (
                    <ChevronUp size={14} className="ml-auto" />
                  ) : (
                    <ChevronDown size={14} className="ml-auto" />
                  )}
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3 space-y-2">
                {existingRemarks.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">
                    No edit history yet.
                  </p>
                ) : (
                  [...existingRemarks]
                    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
                    .map((r) => (
                      <div
                        key={String(r.timestamp)}
                        className="bg-muted/50 rounded-lg px-3 py-2 space-y-0.5"
                      >
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{formatTimestamp(r.timestamp)}</span>
                          <span>·</span>
                          <span className="font-bold text-foreground">
                            {r.userName}
                          </span>
                        </div>
                        <p className="text-sm text-foreground">{r.remark}</p>
                      </div>
                    ))
                )}
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>

        {/* Sticky footer */}
        <DialogFooter className="px-6 py-4 border-t border-border flex-shrink-0 bg-card">
          <Button
            variant="outline"
            data-ocid="enquiry.cancel_button"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            data-ocid="enquiry.submit_button"
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading
              ? "Saving..."
              : editRecord
                ? "Update Enquiry"
                : "Create Enquiry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
