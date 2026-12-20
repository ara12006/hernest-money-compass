import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { formatDate, formatRupiah } from "@/lib/finance";
import { cn } from "@/lib/utils";

export type TxRow = {
  id: string;
  amount: number;
  type: string;
  note: string;
  occurred_on: string;
  category_id: string;
  categories: { name: string } | null;
};

export function TransactionRow({ tx, actions }: { tx: TxRow; actions?: ReactNode }) {
  const income = tx.type === "income";
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3">
      <span
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-2xl",
          income ? "bg-success/15 text-success" : "bg-secondary text-secondary-foreground",
        )}
      >
        {income ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{tx.note || tx.categories?.name || "Transaksi"}</p>
        <p className="truncate text-xs text-muted-foreground">
          {tx.categories?.name ?? "Tanpa kategori"} · {formatDate(tx.occurred_on)}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <span className={cn("text-sm font-semibold whitespace-nowrap", income ? "text-success" : "text-foreground")}>
          {income ? "+" : "-"}
          {formatRupiah(tx.amount)}
        </span>
        {actions}
      </div>
    </li>
  );
}
