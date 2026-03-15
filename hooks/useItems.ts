import { useState, useCallback } from "react";
import { supabase, Item } from "../lib/supabase";

interface ItemFilters {
  category?: string;
  status?: string;
  recommendation?: string;
  search?: string;
}

interface DashboardStats {
  totalScanned: number;
  totalValue: number;
  totalSold: number;
  totalEarned: number;
}

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    totalScanned: 0, totalValue: 0, totalSold: 0, totalEarned: 0,
  });

  const fetchItems = useCallback(async (filters?: ItemFilters) => {
    try {
      setLoading(true);
      let query = supabase.from("items").select("*").order("created_at", { ascending: false });

      if (filters?.category && filters.category !== "all") {
        query = query.eq("category", filters.category);
      }
      if (filters?.status && filters.status !== "all") {
        query = query.eq("status", filters.status);
      }
      if (filters?.recommendation && filters.recommendation !== "all") {
        query = query.eq("recommendation", filters.recommendation);
      }
      if (filters?.search) {
        query = query.or(`item_name.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Failed to fetch items:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await supabase.from("items").select("*");
      if (!data) return;
      setStats({
        totalScanned: data.length,
        totalValue: data
          .filter((i) => i.recommendation === "sell" && i.suggested_price)
          .reduce((sum, i) => sum + (i.suggested_price || 0), 0),
        totalSold: data.filter((i) => i.status === "sold").length,
        totalEarned: data
          .filter((i) => i.status === "sold" && i.sold_price)
          .reduce((sum, i) => sum + (i.sold_price || 0), 0),
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  }, []);

  async function updateStatus(id: string, status: string, soldPrice?: number) {
    const updates: Record<string, unknown> = { status };
    if (status === "sold" && soldPrice) {
      updates.sold_price = soldPrice;
      updates.sold_date = new Date().toISOString();
    }
    const { error } = await supabase.from("items").update(updates).eq("id", id);
    if (error) throw error;
  }

  async function deleteItem(id: string) {
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) throw error;
  }

  return { items, loading, stats, fetchItems, fetchStats, updateStatus, deleteItem };
}
