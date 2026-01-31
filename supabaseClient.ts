
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'doula_admin_supabase_config';

export interface SupabaseConfig {
  url: string;
  key: string;
}

export const getSupabaseConfig = (): SupabaseConfig | null => {
  const envUrl = process.env.SUPABASE_URL;
  const envKey = process.env.SUPABASE_ANON_KEY;

  if (envUrl && envKey) {
    return { url: envUrl, key: envKey };
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const saveSupabaseConfig = (config: SupabaseConfig) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
};

export const clearSupabaseConfig = () => {
  localStorage.removeItem(STORAGE_KEY);
};

export const createSupabaseClient = (): SupabaseClient | null => {
  const config = getSupabaseConfig();
  if (!config || !config.url || !config.key) return null;
  return createClient(config.url, config.key);
};

// Singleton instance for the app
export let supabase = createSupabaseClient();

export const refreshSupabaseClient = () => {
  supabase = createSupabaseClient();
  return supabase;
};
