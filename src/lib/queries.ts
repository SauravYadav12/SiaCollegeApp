"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api-client";
import type { AdminOffering, Catalog, Lead, Settings, Stats, University } from "./types";
import type { EnquiryInput, OfferingInput, UniversityInput } from "./validation";
import type { LeadStatus } from "./constants";
import type { AdminSession } from "./session-token";

export const keys = {
  catalog: ["public", "catalog"] as const,
  me: ["admin", "me"] as const,
  stats: ["admin", "stats"] as const,
  universities: ["admin", "universities"] as const,
  offerings: ["admin", "offerings"] as const,
  settings: ["admin", "settings"] as const,
  leads: (filters?: { status?: string; q?: string }) => ["admin", "leads", filters ?? {}] as const,
};

export const useCatalog = () =>
  useQuery({
    queryKey: keys.catalog,
    queryFn: () => api<Catalog>("/api/catalog"),
    staleTime: 5 * 60 * 1000,
    gcTime: 7 * 24 * 60 * 60 * 1000,
    meta: { persist: true },
  });

export const useSubmitEnquiry = () =>
  useMutation({
    mutationFn: (input: EnquiryInput) => api<{ ok: true; id: string }>("/api/enquiries", { method: "POST", json: input }),
  });

export const useLogin = () =>
  useMutation({
    mutationFn: (input: { email: string; password: string }) => api<AdminSession>("/api/auth/login", { method: "POST", json: input }),
  });

export const useMe = () => useQuery({ queryKey: keys.me, queryFn: () => api<AdminSession>("/api/auth/me"), staleTime: Infinity });

export const useStats = () => useQuery({ queryKey: keys.stats, queryFn: () => api<Stats>("/api/admin/stats") });

export const useUniversities = () =>
  useQuery({
    queryKey: keys.universities,
    queryFn: () => api<(University & { offerings: number })[]>("/api/admin/universities"),
  });

export const useOfferings = () =>
  useQuery({ queryKey: keys.offerings, queryFn: () => api<AdminOffering[]>("/api/admin/offerings") });

export const useLeads = (filters: { status?: string; q?: string }) =>
  useQuery({
    queryKey: keys.leads(filters),
    queryFn: () => api<Lead[]>(`/api/admin/leads?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][])}`),
    placeholderData: (previous) => previous,
  });

function useAdminMutation<TInput, TOutput>(fn: (input: TInput) => Promise<TOutput>, invalidate: readonly (readonly string[])[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all([...invalidate, keys.stats, keys.catalog].map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}

export const useSaveUniversity = () =>
  useAdminMutation(
    ({ id, ...input }: UniversityInput & { id?: string }) =>
      api<University>(id ? `/api/admin/universities/${id}` : "/api/admin/universities", { method: id ? "PATCH" : "POST", json: input }),
    [keys.universities, keys.offerings],
  );

export const useDeleteUniversity = () =>
  useAdminMutation((id: string) => api(`/api/admin/universities/${id}`, { method: "DELETE" }), [keys.universities]);

export const useSaveOffering = () =>
  useAdminMutation(
    ({ id, ...input }: Partial<OfferingInput> & { id?: string }) =>
      api<AdminOffering>(id ? `/api/admin/offerings/${id}` : "/api/admin/offerings", { method: id ? "PATCH" : "POST", json: input }),
    [keys.offerings, keys.universities],
  );

export const useDeleteOffering = () =>
  useAdminMutation((id: string) => api(`/api/admin/offerings/${id}`, { method: "DELETE" }), [keys.offerings, keys.universities]);

export const useImportOfferings = () =>
  useAdminMutation(
    (csv: string) =>
      api<{ created: number; updated: number; skipped: number; errors: string[] }>("/api/admin/offerings/import", { method: "POST", json: { csv } }),
    [keys.offerings, keys.universities],
  );

export const useSettings = () => useQuery({ queryKey: keys.settings, queryFn: () => api<Settings>("/api/admin/settings") });

export const useSaveSettings = () =>
  useAdminMutation((input: Settings) => api<Settings>("/api/admin/settings", { method: "PATCH", json: input }), [keys.settings]);

export const useUpdateLead = () =>
  useAdminMutation(
    ({ id, ...input }: { id: string; status?: LeadStatus; notes?: string }) => api<Lead>(`/api/admin/leads/${id}`, { method: "PATCH", json: input }),
    [["admin", "leads"]],
  );

export const useDeleteLead = () =>
  useAdminMutation((id: string) => api(`/api/admin/leads/${id}`, { method: "DELETE" }), [["admin", "leads"]]);
