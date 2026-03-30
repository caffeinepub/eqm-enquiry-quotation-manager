import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PrintFormatRecord {
    id: bigint;
    name: string;
    createdAt: bigint;
    columns: Array<string>;
}
export interface EnquiryRecord {
    eNo: bigint;
    kao: string;
    status: Status;
    customerType: CustomerType;
    emailId: string;
    qtnDate: string;
    sampleDetails: string;
    createdAt: bigint;
    eDate: string;
    tcfRequired: boolean;
    qtnNo: string;
    updatedAt: bigint;
    amcType: AmcType;
    quotationFor: string;
    fuDetails: string;
    companyName: string;
    place: string;
    kindAttnTo: string;
    refCategory: string;
    feederName: string;
    location: string;
    yesNo: boolean;
    qtnAmtINR: number;
    contactDetails: string;
}
export interface EnquiryRemark {
    remark: string;
    userName: string;
    changedFields: Array<string>;
    timestamp: bigint;
    enquiryNo: bigint;
}
export interface UserProfile {
    name: string;
}
export enum AmcType {
    amc = "amc",
    miscellaneous = "miscellaneous",
    regular = "regular"
}
export enum CustomerType {
    newCustomer = "newCustomer",
    existing = "existing"
}
export enum Status {
    pending = "pending",
    sent = "sent",
    followUp = "followUp",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addEnquiryRemark(enquiryNo: bigint, remark: string, userName: string, changedFields: Array<string>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createEnquiry(enquiry: EnquiryRecord): Promise<bigint>;
    createPrintFormat(printFormat: PrintFormatRecord): Promise<bigint>;
    deleteEnquiry(enquiryNo: bigint): Promise<void>;
    deletePrintFormat(formatId: bigint): Promise<void>;
    getAllEnquiries(): Promise<Array<EnquiryRecord>>;
    getAllPrintFormats(): Promise<Array<PrintFormatRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getEnquiry(enquiryNo: bigint): Promise<EnquiryRecord | null>;
    getEnquiryRemarks(enquiryNo: bigint): Promise<Array<EnquiryRemark>>;
    getPrintFormat(formatId: bigint): Promise<PrintFormatRecord | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateEnquiry(enquiryNo: bigint, updatedEnquiry: EnquiryRecord): Promise<void>;
    updatePrintFormat(formatId: bigint, updatedFormat: PrintFormatRecord): Promise<void>;
}
