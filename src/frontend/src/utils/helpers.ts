import { AmcType, CustomerType, Status } from "../backend.d";

export const COLUMN_LABELS: Record<string, string> = {
  eNo: "E-No.",
  eDate: "E-Date",
  companyName: "Company Name",
  yesNo: "Yes/No",
  quotationFor: "Quotation For",
  tcfRequired: "TCF Required",
  amcType: "AMC Type",
  customerType: "Customer Type",
  qtnNo: "Qtn. No.",
  sampleDetails: "Sample Details",
  qtnAmtINR: "Qtn Amt (INR)",
  qtnDate: "Qtn Date",
  kindAttnTo: "Kind Attn. To",
  emailId: "Email ID",
  contactDetails: "Contact Details",
  refCategory: "Ref. Category",
  fuDetails: "FU Details & Action Plan",
  kao: "KAO",
  place: "Place",
  location: "Location",
  feederName: "Feeder Name",
  status: "Status",
};

export const ALL_COLUMNS = Object.keys(COLUMN_LABELS);

export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatINR(amount: number): string {
  if (amount === undefined || amount === null) return "-";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getAmcLabel(type: AmcType): string {
  const map: Record<AmcType, string> = {
    [AmcType.amc]: "AMC",
    [AmcType.regular]: "Regular",
    [AmcType.miscellaneous]: "Miscellaneous",
  };
  return map[type] ?? type;
}

export function getCustomerLabel(type: CustomerType): string {
  const map: Record<CustomerType, string> = {
    [CustomerType.existing]: "Existing Customer",
    [CustomerType.newCustomer]: "New Customer",
  };
  return map[type] ?? type;
}

export function getStatusLabel(status: Status): string {
  const map: Record<Status, string> = {
    [Status.pending]: "Pending",
    [Status.sent]: "Sent",
    [Status.approved]: "Approved",
    [Status.rejected]: "Rejected",
    [Status.followUp]: "Follow-Up",
  };
  return map[status] ?? status;
}

export function getStatusBadgeClass(status: Status): string {
  const map: Record<Status, string> = {
    [Status.pending]: "status-badge-pending",
    [Status.sent]: "status-badge-sent",
    [Status.approved]: "status-badge-approved",
    [Status.rejected]: "status-badge-rejected",
    [Status.followUp]: "status-badge-followUp",
  };
  return map[status] ?? "";
}

export function getFieldValue(
  record: Record<string, unknown>,
  key: string,
): string {
  const val = record[key];
  if (val === null || val === undefined) return "-";
  if (key === "eNo") return String(val);
  if (key === "eDate" || key === "qtnDate") return formatDate(String(val));
  if (key === "qtnAmtINR") return formatINR(Number(val));
  if (key === "yesNo") return val ? "Yes" : "No";
  if (key === "tcfRequired") return val ? "Required" : "Not Required";
  if (key === "amcType") return getAmcLabel(val as AmcType);
  if (key === "customerType") return getCustomerLabel(val as CustomerType);
  if (key === "status") return getStatusLabel(val as Status);
  return String(val);
}
