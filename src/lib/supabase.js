import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const client = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: typeof window === "undefined" ? undefined : window.sessionStorage,
    },
  })
  : null;

export function getSupabaseClient() {
  if (!client) {
    throw new Error("Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY nas variáveis de ambiente do deploy.");
  }
  return client;
}

export function getAvatarUrl(path) {
  if (!path || !client) return "";
  return client.storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

export function getTeamBadgeUrl(path) {
  if (!path || !client) return "";
  return client.storage.from("team-badges").getPublicUrl(path).data.publicUrl;
}
