// ============================================================================
// KONFIGURASI SUPABASE - ANEMIA DETECTOR PEKANBARU
// ============================================================================

export const SUPABASE_CONFIG = {
  SUPABASE_URL: "https://rinappbnkreiodhdwsyt.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_XnSGT7GCoIvbHBew5d0D4Q_uP3GEL5E"
};

export function isSupabaseConfigured() {
  return (
    typeof SUPABASE_CONFIG.SUPABASE_URL === "string" &&
    SUPABASE_CONFIG.SUPABASE_URL.startsWith("https://") &&
    typeof SUPABASE_CONFIG.SUPABASE_ANON_KEY === "string" &&
    SUPABASE_CONFIG.SUPABASE_ANON_KEY.length > 20
  );
}
