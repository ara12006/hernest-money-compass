import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type Me = {
  userId: string;
  displayName: string;
  email: string | null;
  isAdmin: boolean;
};

// Returns the signed-in user's profile and role, creating the profile the first
// time she opens the app (a database trigger then fills in her sample data).
export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Me> => {
    const claims = context.claims as Record<string, unknown>;
    const email = typeof claims["email"] === "string" ? claims["email"] : null;
    const name = typeof claims["name"] === "string" ? claims["name"] : null;

    const read = () =>
      context.supabase
        .from("profiles")
        .select("display_name, email")
        .eq("user_id", context.userId)
        .maybeSingle();

    let { data: profile, error } = await read();
    if (error) throw new Error("Profil tidak dapat dimuat.");
    if (!profile) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error: insertError } = await supabaseAdmin.from("profiles").upsert(
        {
          user_id: context.userId,
          display_name: name ?? email?.split("@")[0] ?? "Pengguna",
          email,
        },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
      if (insertError) {
        console.error("Could not create profile", insertError);
        throw new Error("Profil tidak dapat dibuat.");
      }
      ({ data: profile, error } = await read());
      if (error || !profile) throw new Error("Profil tidak dapat dimuat.");
    }

    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });

    return {
      userId: context.userId,
      displayName: profile.display_name,
      email: profile.email,
      isAdmin: isAdmin === true,
    };
  });

// Admin only: give or remove the admin role of another account.
export const setUserAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ userId: z.string().uuid(), admin: z.boolean() }).parse(d))
  .handler(async ({ data, context }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const { data: isAdmin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || isAdmin !== true) throw new Error("Forbidden");
    if (data.userId === context.userId && !data.admin) {
      return { ok: false, error: "Anda tidak dapat mencabut peran admin dari akun sendiri." };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: target } = await supabaseAdmin
      .from("profiles")
      .select("user_id")
      .eq("user_id", data.userId)
      .maybeSingle();
    if (!target) return { ok: false, error: "Pengguna tidak ditemukan." };

    const result = data.admin
      ? await supabaseAdmin
          .from("user_roles")
          .upsert(
            { user_id: data.userId, role: "admin" },
            { onConflict: "user_id,role", ignoreDuplicates: true },
          )
      : await supabaseAdmin
          .from("user_roles")
          .delete()
          .eq("user_id", data.userId)
          .eq("role", "admin");
    if (result.error) {
      console.error("Could not change role", result.error);
      return { ok: false, error: "Peran tidak dapat diubah. Coba lagi." };
    }
    return { ok: true };
  });
