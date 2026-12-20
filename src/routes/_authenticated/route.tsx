import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import {
  LayoutDashboard,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  Tags,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";

import { Brand } from "@/components/app/ui";
import { meQuery } from "@/lib/data";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context }) => {
    if (!context.session) throw redirect({ to: "/" });
    const me = await context.queryClient.ensureQueryData(meQuery(context.session.user.id));
    return { me };
  },
  component: AppLayout,
});

const CLIENT_NAV = [
  { to: "/dashboard", label: "Dasbor", icon: LayoutDashboard },
  { to: "/transaksi", label: "Transaksi", icon: ReceiptText },
  { to: "/anggaran", label: "Anggaran", icon: Wallet },
  { to: "/tabungan", label: "Tabungan", icon: PiggyBank },
  { to: "/profil", label: "Profil", icon: UserRound },
] as const;

const ADMIN_NAV = [
  { to: "/admin", label: "Ringkasan", icon: ShieldCheck },
  { to: "/admin/pengguna", label: "Pengguna", icon: Users },
  { to: "/admin/kategori", label: "Kategori", icon: Tags },
] as const;

const sideLink =
  "flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";
const sideActive = "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary";
const tabLink =
  "flex min-w-16 shrink-0 flex-col items-center gap-1 rounded-2xl px-3 py-2 text-[11px] font-medium text-muted-foreground";
const tabActive = "bg-secondary text-secondary-foreground";

function AppLayout() {
  const { me } = Route.useRouteContext();

  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-6 bg-sidebar p-5 text-sidebar-foreground md:flex">
        <Link to="/dashboard" aria-label="MyBudgetHer">
          <Brand />
        </Link>
        <nav aria-label="Menu utama" className="flex flex-col gap-1">
          {CLIENT_NAV.map((item) => (
            <Link key={item.to} to={item.to} className={sideLink} activeProps={{ className: sideActive }}>
              <item.icon className="size-4" /> {item.label}
            </Link>
          ))}
        </nav>
        {me.isAdmin && (
          <nav aria-label="Menu admin" className="flex flex-col gap-1">
            <p className="px-4 pb-1 text-xs font-semibold tracking-wider text-sidebar-foreground/60 uppercase">
              Admin
            </p>
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={sideLink}
                activeProps={{ className: sideActive }}
                activeOptions={{ exact: item.to === "/admin" }}
              >
                <item.icon className="size-4" /> {item.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="mt-auto rounded-2xl bg-sidebar-accent p-4 text-sm">
          <p className="truncate font-semibold text-sidebar-accent-foreground">{me.displayName}</p>
          <p className="mt-0.5 text-xs text-sidebar-foreground/70">
            {me.isAdmin ? "Admin" : "Klien"}
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3 md:hidden">
          <Brand />
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {me.isAdmin ? "Admin" : "Klien"}
          </span>
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-6 pb-28 sm:px-8 md:pb-12">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-40 flex gap-1 overflow-x-auto border-t bg-card px-2 py-2 md:hidden"
      >
        {CLIENT_NAV.map((item) => (
          <Link key={item.to} to={item.to} className={tabLink} activeProps={{ className: tabActive }}>
            <item.icon className="size-5" /> {item.label}
          </Link>
        ))}
        {me.isAdmin &&
          ADMIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={tabLink}
              activeProps={{ className: tabActive }}
              activeOptions={{ exact: item.to === "/admin" }}
            >
              <item.icon className="size-5" /> {item.to === "/admin" ? "Admin" : item.label}
            </Link>
          ))}
      </nav>
    </div>
  );
}
