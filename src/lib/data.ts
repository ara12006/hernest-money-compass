// Queries for the signed-in user's data. They run in the browser with her own
// access, so each user only ever reads her own rows.
import { queryOptions, type QueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";
import { getMe } from "@/lib/account.functions";
import { monthStart, shiftMonth } from "@/lib/finance";

export type TxType = "income" | "expense";

export const meQuery = (userId: string) =>
  queryOptions({
    queryKey: ["me", userId],
    queryFn: () => getMe(),
    staleTime: 5 * 60 * 1000,
  });

/** Refreshes every money figure after a change. */
export function invalidateData(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "me" });
}

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, type")
        .order("type")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

export type TxFilters = { month: string; type?: TxType; categoryId?: string; q?: string };

const TX_COLUMNS = "id, amount, type, note, occurred_on, category_id, is_sample, categories(name)";

export const transactionsQuery = (filters: TxFilters) =>
  queryOptions({
    queryKey: ["transactions", filters],
    queryFn: async () => {
      let query = supabase
        .from("transactions")
        .select(TX_COLUMNS)
        .gte("occurred_on", monthStart(filters.month))
        .lt("occurred_on", monthStart(shiftMonth(filters.month, 1)));
      if (filters.type) query = query.eq("type", filters.type);
      if (filters.categoryId) query = query.eq("category_id", filters.categoryId);
      if (filters.q) query = query.ilike("note", `%${filters.q.replace(/[%_\\]/g, "\\$&")}%`);
      const { data, error } = await query
        .order("occurred_on", { ascending: false })
        .order("id")
        .limit(500);
      if (error) throw error;
      return data;
    },
  });

export const recentTransactionsQuery = () =>
  queryOptions({
    queryKey: ["transactions", "recent"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select(TX_COLUMNS)
        .order("occurred_on", { ascending: false })
        .order("id")
        .limit(6);
      if (error) throw error;
      return data;
    },
  });

export const monthlyTotalsQuery = () =>
  queryOptions({
    queryKey: ["monthly-totals"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("monthly_totals", { _months: 6 });
      if (error) throw error;
      return data;
    },
  });

export const categorySpendQuery = (month: string) =>
  queryOptions({
    queryKey: ["category-spend", month],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("category_spend", { _month: monthStart(month) });
      if (error) throw error;
      return data;
    },
  });

export const budgetsQuery = (month: string) =>
  queryOptions({
    queryKey: ["budgets", month],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("budgets")
        .select("id, limit_amount, category_id, categories(name)")
        .eq("month", monthStart(month))
        .order("limit_amount", { ascending: false })
        .order("id");
      if (error) throw error;
      return data;
    },
  });

export const goalsQuery = () =>
  queryOptions({
    queryKey: ["goals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("savings_goals")
        .select("id, name, target_amount, saved_amount, deadline")
        .order("created_at", { ascending: false })
        .order("id");
      if (error) throw error;
      return data;
    },
  });

const adminStatsSchema = z.object({
  users: z.number(),
  transactions: z.number(),
  total_income: z.number(),
  total_expense: z.number(),
  top_categories: z.array(z.object({ name: z.string(), count: z.number(), total: z.number() })),
  monthly: z.array(z.object({ month: z.string(), income: z.number(), expense: z.number() })),
});

export const adminStatsQuery = () =>
  queryOptions({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_stats");
      if (error) throw error;
      return adminStatsSchema.parse(data);
    },
  });

export const adminUsersQuery = () =>
  queryOptions({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("admin_users");
      if (error) throw error;
      return data;
    },
  });
