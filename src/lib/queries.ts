"use client";

import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { api } from "./api-client";
import type { AdminOffering, Catalog, Lead, Settings, Stats, University } from "./types";
import type { EnquiryInput, OfferingInput, UniversityInput } from "./validation";
import type { LeadStatus } from "./constants";
import type { AdminSession } from "./session-token";

type UniversityRow = University & { offerings: number };
type LeadFilters = { status?: string; q?: string };

const ADMIN_STALE = 60 * 1000;

export const keys = {
  catalog: ["public", "catalog"] as const,
  me: ["admin", "me"] as const,
  stats: ["admin", "stats"] as const,
  universities: ["admin", "universities"] as const,
  offerings: ["admin", "offerings"] as const,
  settings: ["admin", "settings"] as const,
  allLeads: ["admin", "leads"] as const,
  leads: (filters: LeadFilters = {}) => ["admin", "leads", filters] as const,
};

const leadsUrl = (filters: LeadFilters) =>
  `/api/admin/leads?${new URLSearchParams(Object.entries(filters).filter(([, v]) => v) as [string, string][])}`;

export const adminQueries = {
  stats: queryOptions({ queryKey: keys.stats, queryFn: () => api<Stats>("/api/admin/stats"), staleTime: ADMIN_STALE }),
  universities: queryOptions({ queryKey: keys.universities, queryFn: () => api<UniversityRow[]>("/api/admin/universities"), staleTime: ADMIN_STALE }),
  offerings: queryOptions({ queryKey: keys.offerings, queryFn: () => api<AdminOffering[]>("/api/admin/offerings"), staleTime: ADMIN_STALE }),
  settings: queryOptions({ queryKey: keys.settings, queryFn: () => api<Settings>("/api/admin/settings"), staleTime: ADMIN_STALE }),
  leads: (filters: LeadFilters = {}) => queryOptions({ queryKey: keys.leads(filters), queryFn: () => api<Lead[]>(leadsUrl(filters)), staleTime: ADMIN_STALE }),
};

export const prefetchAdmin = (client: QueryClient) =>
  Promise.all([
    client.prefetchQuery(adminQueries.stats),
    client.prefetchQuery(adminQueries.offerings),
    client.prefetchQuery(adminQueries.universities),
    client.prefetchQuery(adminQueries.settings),
    client.prefetchQuery(adminQueries.leads()),
  ]);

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
export const useStats = () => useQuery(adminQueries.stats);
export const useUniversities = () => useQuery(adminQueries.universities);
export const useOfferings = () => useQuery(adminQueries.offerings);
export const useSettings = () => useQuery(adminQueries.settings);
export const useLeads = (filters: LeadFilters) => useQuery({ ...adminQueries.leads(filters), placeholderData: (previous) => previous });

const upsert = <T extends { id: string }>(list: T[] | undefined, item: T) =>
  list && (list.some((i) => i.id === item.id) ? list.map((i) => (i.id === item.id ? item : i)) : [item, ...list]);

const remove = <T extends { id: string }>(list: T[] | undefined, id: string) => list?.filter((i) => i.id !== id);

const markStale = (client: QueryClient, queryKeys: QueryKey[]) =>
  queryKeys.forEach((queryKey) => client.invalidateQueries({ queryKey, refetchType: "none" }));

const changed = (client: QueryClient, ...extra: QueryKey[]) => markStale(client, [keys.stats, keys.catalog, ...extra]);

export function useSaveOffering() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: OfferingInput & { id?: string }) =>
      api<AdminOffering>(id ? `/api/admin/offerings/${id}` : "/api/admin/offerings", { method: id ? "PATCH" : "POST", json: input }),
    onSuccess: (offering) => {
      client.setQueryData<AdminOffering[]>(keys.offerings, (list) => upsert(list, offering));
      changed(client, keys.universities);
    },
  });
}

export function useToggleOffering() {
  const client = useQueryClient();
  const setActive = (id: string, active: boolean) =>
    client.setQueryData<AdminOffering[]>(keys.offerings, (list) => list?.map((o) => (o.id === id ? { ...o, active } : o)));
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => api<AdminOffering>(`/api/admin/offerings/${id}`, { method: "PATCH", json: { active } }),
    onMutate: ({ id, active }) => setActive(id, active),
    onError: (_error, { id, active }) => setActive(id, !active),
    onSuccess: () => changed(client),
  });
}

export function useDeleteOffering() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/admin/offerings/${id}`, { method: "DELETE" }),
    onSuccess: (_result, id) => {
      client.setQueryData<AdminOffering[]>(keys.offerings, (list) => remove(list, id));
      changed(client, keys.universities);
    },
  });
}

export function useImportOfferings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (csv: string) =>
      api<{ created: number; updated: number; skipped: number; errors: string[] }>("/api/admin/offerings/import", { method: "POST", json: { csv } }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: keys.offerings });
      changed(client, keys.universities);
    },
  });
}

export function useSaveUniversity() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: UniversityInput & { id?: string }) =>
      api<University>(id ? `/api/admin/universities/${id}` : "/api/admin/universities", { method: id ? "PATCH" : "POST", json: input }),
    onSuccess: (university) => {
      client.setQueryData<UniversityRow[]>(keys.universities, (list) =>
        upsert(list, { ...university, offerings: list?.find((u) => u.id === university.id)?.offerings ?? 0 })?.sort((a, b) => a.name.localeCompare(b.name)),
      );
      changed(client, keys.offerings);
    },
  });
}

export function useDeleteUniversity() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/admin/universities/${id}`, { method: "DELETE" }),
    onSuccess: (_result, id) => {
      client.setQueryData<UniversityRow[]>(keys.universities, (list) => remove(list, id));
      changed(client);
    },
  });
}

export function useSaveSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Settings) => api<Settings>("/api/admin/settings", { method: "PATCH", json: input }),
    onSuccess: (settings) => {
      client.setQueryData(keys.settings, settings);
      markStale(client, [keys.catalog]);
    },
  });
}

export function useUpdateLead() {
  const client = useQueryClient();
  const patch = (id: string, values: Partial<Lead>) =>
    client.setQueriesData<Lead[]>({ queryKey: keys.allLeads }, (list) => list?.map((l) => (l.id === id ? { ...l, ...values } : l)));
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; status?: LeadStatus; notes?: string }) => api<Lead>(`/api/admin/leads/${id}`, { method: "PATCH", json: input }),
    onMutate: ({ id, ...input }) => {
      const previous = client.getQueriesData<Lead[]>({ queryKey: keys.allLeads }).flatMap(([, list]) => list ?? []).find((l) => l.id === id);
      patch(id, input);
      return { previous };
    },
    onError: (_error, { id }, context) => context?.previous && patch(id, context.previous),
    onSuccess: (lead) => {
      patch(lead.id, lead);
      markStale(client, [keys.allLeads, keys.stats]);
    },
  });
}

export function useDeleteLead() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/api/admin/leads/${id}`, { method: "DELETE" }),
    onSuccess: (_result, id) => {
      client.setQueriesData<Lead[]>({ queryKey: keys.allLeads }, (list) => remove(list, id));
      markStale(client, [keys.stats]);
    },
  });
}
