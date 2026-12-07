"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { useCatalog } from "@/lib/queries";
import type { Catalog } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";

export function CatalogGate({ fallback, children }: { fallback: ReactNode; children: (catalog: Catalog) => ReactNode }) {
  const catalog = useCatalog();
  const hydrated = useHydrated();

  if (!hydrated || catalog.isPending) return fallback;

  if (!catalog.data) {
    return (
      <EmptyState icon={<WifiOff className="size-7" />} title="Couldn't load courses">
        <p>Please check your internet connection and try again.</p>
        <Button className="mt-4" onClick={() => catalog.refetch()}>
          <RefreshCw className="size-4" /> Try again
        </Button>
      </EmptyState>
    );
  }

  return children(catalog.data);
}

export const FormSkeleton = () => (
  <div className="space-y-5">
    {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-20" />)}
    <Skeleton className="h-13" />
  </div>
);
