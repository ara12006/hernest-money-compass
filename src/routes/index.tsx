import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, PiggyBank, ReceiptText, ShieldCheck, Target, Wallet } from "lucide-react";

import { Brand } from "@/components/app/ui";
import { SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";
import { formatRupiah } from "@/lib/finance";

const TITLE = "MyBudgetHer: Pengelolaan Keuangan Pribadi Perempuan";
const DESCRIPTION =
  "Sistem informasi pengelolaan keuangan dan pengeluaran pribadi perempuan: catat transaksi, atur anggaran, dan capai target tabungan.";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const out: { error?: string; error_description?: string } = {};
    const error = s["error"];
    const description = s["error_description"];
    if (typeof error === "string") out.error = error;
    if (typeof description === "string") out.error_description = description;
    return out;
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: ReceiptText,
    title: "Catat setiap transaksi",
    text: "Pemasukan dan pengeluaran harian tercatat rapi per kategori, dari belanja harian sampai perawatan diri.",
  },
  {
    icon: Wallet,
    title: "Anggaran yang terjaga",
    text: "Tetapkan batas bulanan per kategori dan dapatkan peringatan sebelum pengeluaran melewati batas.",
  },
  {
    icon: Target,
    title: "Target tabungan",
    text: "Dana darurat, liburan, atau pendidikan: pantau seberapa dekat Anda dengan setiap tujuan.",
  },
  {
    icon: ShieldCheck,
    title: "Data pribadi tetap pribadi",
    text: "Setiap pengguna hanya melihat catatan keuangannya sendiri.",
  },
];

const PREVIEW = [
  { name: "Belanja Harian", spent: 1240000, limit: 1500000 },
  { name: "Perawatan Diri", spent: 275000, limit: 300000 },
  { name: "Transportasi", spent: 285000, limit: 350000 },
];

function Index() {
  const { error, error_description } = Route.useSearch();
  const { data: session } = lovable.auth.useSession();

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <Brand />
        {session && (
          <Link
            to="/dashboard"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Buka dasbor <ArrowRight className="size-4" />
          </Link>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-xs font-semibold tracking-wide text-secondary-foreground uppercase">
              <PiggyBank className="size-4" /> Keuangan pribadi perempuan
            </p>
            <h1 className="mt-5 text-4xl leading-tight font-semibold text-foreground sm:text-5xl">
              MyBudgetHer
            </h1>
            <p className="mt-3 font-display text-xl text-primary sm:text-2xl">
              Sistem Informasi Pengelolaan Keuangan dan Pengeluaran Pribadi Perempuan
            </p>
            <p className="mt-5 max-w-xl text-base text-muted-foreground">
              Kendalikan uang Anda dengan tenang. Catat pengeluaran, atur anggaran bulanan, dan
              wujudkan target tabungan dalam satu tempat.
            </p>

            {error !== undefined && (
              <p role="alert" className="mt-6 rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
                Proses masuk belum selesai.
                {error_description ? ` ${error_description}` : ""} Silakan coba lagi.
              </p>
            )}

            <div className="mt-8">
              {session ? (
                <Link
                  to="/dashboard"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-base font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Buka dasbor saya <ArrowRight className="size-4" />
                </Link>
              ) : (
                <SignInButtons locale="id" callbackURL="/dashboard" errorCallbackURL="/" />
              )}
            </div>
          </div>

          <div className="rounded-[2rem] bg-brand-gradient p-6 text-primary-foreground shadow-soft sm:p-8">
            <p className="text-sm opacity-80">Saldo bulan ini</p>
            <p className="mt-1 font-display text-4xl font-semibold">{formatRupiah(2880000)}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-primary-foreground/10 p-3">
                <p className="opacity-80">Pemasukan</p>
                <p className="mt-1 font-semibold">{formatRupiah(7350000)}</p>
              </div>
              <div className="rounded-2xl bg-primary-foreground/10 p-3">
                <p className="opacity-80">Pengeluaran</p>
                <p className="mt-1 font-semibold">{formatRupiah(4470000)}</p>
              </div>
            </div>
            <div className="mt-5 space-y-4 rounded-3xl bg-card p-5 text-card-foreground">
              <p className="text-sm font-semibold">Anggaran</p>
              {PREVIEW.map((row) => (
                <div key={row.name}>
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="font-medium">{row.name}</span>
                    <span className="text-muted-foreground">
                      {formatRupiah(row.spent)} / {formatRupiah(row.limit)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-muted">
                    <div
                      className="h-2 rounded-full bg-rose"
                      style={{ width: `${Math.round((row.spent / row.limit) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <article key={f.title} className="rounded-3xl border bg-card p-6">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
                <f.icon className="size-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">{f.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        MyBudgetHer · Sistem Informasi Pengelolaan Keuangan dan Pengeluaran Pribadi Perempuan
      </footer>
    </div>
  );
}
