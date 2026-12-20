import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { monthLabel, shiftMonth } from "@/lib/finance";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={cn("rounded-3xl border bg-card p-5 shadow-soft sm:p-6", className)}>
      {children}
    </section>
  );
}

export function MonthSwitcher({
  month,
  onChange,
}: {
  month: string;
  onChange: (month: string) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border bg-card p-1">
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Bulan sebelumnya"
        onClick={() => onChange(shiftMonth(month, -1))}
      >
        <ChevronLeft />
      </Button>
      <span className="min-w-32 text-center text-sm font-medium capitalize">{monthLabel(month)}</span>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-full"
        aria-label="Bulan berikutnya"
        onClick={() => onChange(shiftMonth(month, 1))}
      >
        <ChevronRight />
      </Button>
    </div>
  );
}

/** Loading, error and empty states for a block that shows fetched data. */
export function QueryState({
  isPending,
  error,
  isEmpty,
  emptyText,
  children,
}: {
  isPending: boolean;
  error: unknown;
  isEmpty?: boolean;
  emptyText?: string;
  children: ReactNode;
}) {
  if (isPending) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-2/3 rounded-xl" />
      </div>
    );
  }
  if (error) {
    return (
      <p role="alert" className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
        Data tidak dapat dimuat. Muat ulang halaman untuk mencoba lagi.
      </p>
    );
  }
  if (isEmpty) {
    return (
      <p className="rounded-2xl bg-muted p-6 text-center text-sm text-muted-foreground">
        {emptyText ?? "Belum ada data."}
      </p>
    );
  }
  return <>{children}</>;
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img src="/favicon.svg" alt="" className="size-8 rounded-xl" />
      <span className="font-display text-xl font-semibold">
        MyBudget<span className="text-rose">Her</span>
      </span>
    </span>
  );
}
