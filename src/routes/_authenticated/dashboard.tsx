import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Plus } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageHeader, Panel, QueryState } from "@/components/app/ui";
import { TransactionRow } from "@/components/app/transaction-row";
import { categorySpendQuery, monthlyTotalsQuery, recentTransactionsQuery } from "@/lib/data";
import { balance, currentMonth, formatRupiah, monthLabel } from "@/lib/finance";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dasbor · MyBudgetHer" },
      { name: "description", content: "Ringkasan saldo, pemasukan, dan pengeluaran bulan ini." },
      { property: "og:title", content: "Dasbor · MyBudgetHer" },
      { property: "og:description", content: "Ringkasan saldo, pemasukan, dan pengeluaran bulan ini." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 12,
};

function compact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  if (value >= 1_000) return `${Math.round(value / 1_000)} rb`;
  return String(value);
}

function Dashboard() {
  const { me } = Route.useRouteContext();
  const month = currentMonth();
  const totals = useQuery(monthlyTotalsQuery());
  const spend = useQuery(categorySpendQuery(month));
  const recent = useQuery(recentTransactionsQuery());

  const thisMonth = totals.data?.at(-1);
  const income = thisMonth?.income ?? 0;
  const expense = thisMonth?.expense ?? 0;
  const trend = (totals.data ?? []).map((row) => ({
    label: monthLabel(row.month.slice(0, 7), true),
    Pemasukan: row.income,
    Pengeluaran: row.expense,
  }));
  const pie = (spend.data ?? []).map((row) => ({ name: row.name, value: row.total }));

  return (
    <>
      <PageHeader
        title={`Halo, ${me.displayName}`}
        description={`Ringkasan keuangan Anda untuk ${monthLabel(month)}.`}
      >
        <Link
          to="/transaksi"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> Catat transaksi
        </Link>
      </PageHeader>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-brand-gradient p-6 text-primary-foreground shadow-soft">
          <p className="text-sm opacity-80">Saldo bulan ini</p>
          <p className="mt-2 font-display text-3xl font-semibold" data-testid="saldo">
            {totals.isPending ? "…" : formatRupiah(balance(income, expense))}
          </p>
        </div>
        <Panel>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowUpRight className="size-4 text-success" /> Total pemasukan
          </p>
          <p className="mt-2 font-display text-3xl font-semibold" data-testid="pemasukan">
            {totals.isPending ? "…" : formatRupiah(income)}
          </p>
        </Panel>
        <Panel>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowDownRight className="size-4 text-rose" /> Total pengeluaran
          </p>
          <p className="mt-2 font-display text-3xl font-semibold" data-testid="pengeluaran">
            {totals.isPending ? "…" : formatRupiah(expense)}
          </p>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel>
          <h2 className="text-lg font-semibold">Tren 6 bulan</h2>
          <div className="mt-4 h-64">
            <QueryState isPending={totals.isPending} error={totals.error}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend} barGap={4}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                  <YAxis tickFormatter={compact} tickLine={false} axisLine={false} fontSize={12} width={48} />
                  <Tooltip
                    formatter={(value) => formatRupiah(Number(value))}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: "var(--muted)" }}
                  />
                  <Bar dataKey="Pemasukan" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Pengeluaran" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </QueryState>
          </div>
        </Panel>

        <Panel>
          <h2 className="text-lg font-semibold">Pengeluaran per kategori</h2>
          <QueryState
            isPending={spend.isPending}
            error={spend.error}
            isEmpty={pie.length === 0}
            emptyText="Belum ada pengeluaran bulan ini."
          >
            <div className="mt-2 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pie} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                    {pie.map((row, i) => (
                      <Cell key={row.name} fill={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatRupiah(Number(value))} contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {pie.slice(0, 6).map((row, i) => (
                <li key={row.name} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                    />
                    <span className="truncate">{row.name}</span>
                  </span>
                  <span className="shrink-0 font-medium">{formatRupiah(row.value)}</span>
                </li>
              ))}
            </ul>
          </QueryState>
        </Panel>
      </div>

      <Panel className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Transaksi terbaru</h2>
          <Link to="/transaksi" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            Lihat semua
          </Link>
        </div>
        <div className="mt-3">
          <QueryState
            isPending={recent.isPending}
            error={recent.error}
            isEmpty={recent.data?.length === 0}
            emptyText="Belum ada transaksi. Catat transaksi pertama Anda."
          >
            <ul className="divide-y">
              {(recent.data ?? []).map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </ul>
          </QueryState>
        </div>
      </Panel>
    </>
  );
}
