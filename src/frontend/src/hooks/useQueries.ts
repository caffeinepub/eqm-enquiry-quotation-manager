import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  EnquiryRecord,
  EnquiryRemark,
  PrintFormatRecord,
} from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useAllEnquiries() {
  const { actor, isFetching } = useActor();
  return useQuery<EnquiryRecord[]>({
    queryKey: ["enquiries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEnquiries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllPrintFormats() {
  const { actor, isFetching } = useActor();
  return useQuery<PrintFormatRecord[]>({
    queryKey: ["printFormats"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPrintFormats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateEnquiry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enquiry: EnquiryRecord) => actor!.createEnquiry(enquiry),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["enquiries"] }),
  });
}

export function useUpdateEnquiry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enquiry }: { id: bigint; enquiry: EnquiryRecord }) =>
      actor!.updateEnquiry(id, enquiry),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["enquiries"] }),
  });
}

export function useDeleteEnquiry() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteEnquiry(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["enquiries"] }),
  });
}

export function useCreatePrintFormat() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (format: PrintFormatRecord) => actor!.createPrintFormat(format),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["printFormats"] }),
  });
}

export function useUpdatePrintFormat() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, format }: { id: bigint; format: PrintFormatRecord }) =>
      actor!.updatePrintFormat(id, format),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["printFormats"] }),
  });
}

export function useDeletePrintFormat() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePrintFormat(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["printFormats"] }),
  });
}

export function useAddEnquiryRemark() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      enquiryNo,
      remark,
      userName,
      changedFields,
    }: {
      enquiryNo: bigint;
      remark: string;
      userName: string;
      changedFields: string[];
    }) => actor!.addEnquiryRemark(enquiryNo, remark, userName, changedFields),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({ queryKey: ["remarks", String(vars.enquiryNo)] }),
  });
}

export function useEnquiryRemarks(enquiryNo: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<EnquiryRemark[]>({
    queryKey: ["remarks", String(enquiryNo)],
    queryFn: async () => {
      if (!actor || enquiryNo === null) return [];
      return actor.getEnquiryRemarks(enquiryNo);
    },
    enabled: !!actor && !isFetching && enquiryNo !== null,
  });
}

export function useUserName(): string {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const { data: profile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => actor!.getCallerUserProfile(),
    enabled: !!actor && !isFetching && !!identity,
  });
  const principal = identity?.getPrincipal().toString() ?? "";
  return (
    profile?.name || (principal ? `${principal.slice(0, 10)}...` : "Unknown")
  );
}
