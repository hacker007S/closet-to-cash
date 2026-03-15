import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

// Platform-aware storage adapter
// expo-secure-store only works on native (iOS/Android)
const createStorageAdapter = () => {
  if (Platform.OS === "web") {
    return {
      getItem: (key: string) => {
        const value = localStorage.getItem(key);
        return Promise.resolve(value);
      },
      setItem: (key: string, value: string) => {
        localStorage.setItem(key, value);
        return Promise.resolve();
      },
      removeItem: (key: string) => {
        localStorage.removeItem(key);
        return Promise.resolve();
      },
    };
  }
  // Native: use expo-secure-store
  const SecureStore = require("expo-secure-store");
  return {
    getItem: (key: string) => SecureStore.getItemAsync(key),
    setItem: (key: string, value: string) =>
      SecureStore.setItemAsync(key, value),
    removeItem: (key: string) => SecureStore.deleteItemAsync(key),
  };
};
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: createStorageAdapter(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types
export interface Profile {
  id: string;
  display_name: string | null;
  subscription_tier: "free" | "pro";
  scans_this_month: number;
  scan_reset_date: string;
  created_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  image_url: string;
  enhanced_image_url: string | null;
  item_name: string | null;
  brand: string | null;  category: string | null;
  condition: string | null;
  price_low: number | null;
  price_high: number | null;
  suggested_price: number | null;
  recommendation: "sell" | "keep" | "donate" | null;
  recommendation_reason: string | null;
  listing_title: string | null;
  listing_description: string | null;
  listing_tags: string[] | null;
  recommended_platform: string | null;
  platform_reason: string | null;
  status: "scanned" | "listed" | "sold";
  sold_price: number | null;
  sold_date: string | null;
  ai_raw_response: Record<string, unknown> | null;
  created_at: string;
}