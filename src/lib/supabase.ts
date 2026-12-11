import { createClient } from "@supabase/supabase-js";

const url =
  (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ??
  (import.meta.env["NEXT_PUBLIC_SUPABASE_URL"] as string | undefined) ??
  "https://glmhepqmategjmanwztj.supabase.co";
const key =
  (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ??
  (import.meta.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] as string | undefined) ??
  "sb_publishable_R3uoiOf29Vn3V5_ign7hxg_RhAg_Gso";

export const supabase = createClient(url, key);
