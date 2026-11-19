import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { setResponseHeader } from "@tanstack/react-start/server";

export const getOwnAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const [profile, role] = await Promise.all([
      context.supabase
        .from("academy_profiles")
        .select("full_name, preferred_name")
        .eq("user_id", context.userId)
        .maybeSingle(),
      context.supabase
        .from("academy_user_roles")
        .select("role")
        .eq("user_id", context.userId)
        .eq("role", "admin")
        .maybeSingle(),
    ]);

    return {
      profile: profile.error ? null : profile.data,
      isAdmin: role.error ? null : role.data !== null,
    };
  });
