import { View, Text, ScrollView, TouchableOpacity, RefreshControl } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";
import { useItems } from "../../hooks/useItems";
import { StatCard } from "../../components/ui/StatCard";
import { Card } from "../../components/ui/Card";
import { formatPrice } from "../../lib/utils";

export default function HomeScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { items, stats, fetchItems, fetchStats, loading } = useItems();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchItems();
    fetchStats();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchItems(), fetchStats()]);
    setRefreshing(false);
  }, []);

  const displayName = profile?.display_name || "there";
  const recentItems = items.slice(0, 5);

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerClassName="p-5 pb-10"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C47FF" />}
    >
      {/* Welcome */}
      <Text className="text-2xl font-bold text-ink mb-1">Hey, {displayName}!</Text>
      <Text className="text-muted text-sm mb-6">Ready to find some hidden cash?</Text>

      {/* Scan Button */}
      <TouchableOpacity
        className="bg-primary rounded-2xl py-6 items-center mb-6 shadow-lg"
        onPress={() => router.push("/(tabs)/scan")}
        activeOpacity={0.8}
      >
        <Ionicons name="camera" size={36} color="#fff" />
        <Text className="text-white text-lg font-bold mt-2">Scan an Item</Text>
        <Text className="text-white/70 text-sm">Point your camera at anything you want to sell</Text>
      </TouchableOpacity>

      {/* Stats */}
      <View className="flex-row gap-3 mb-6">
        <StatCard label="Scanned" value={String(stats.totalScanned)} />
        <StatCard label="Value" value={formatPrice(stats.totalValue)} />
        <StatCard label="Sold" value={String(stats.totalSold)} />
      </View>

      {/* Recent Scans */}
      <Text className="text-lg font-bold text-ink mb-3">Recent Scans</Text>
      {recentItems.length === 0 ? (
        <Card>
          <View className="items-center py-6">
            <Ionicons name="scan-outline" size={48} color="#ccc" />
            <Text className="text-muted mt-3 text-center">
              Scan your first item to get started!
            </Text>
          </View>
        </Card>
      ) : (
        <View className="gap-3">
          {recentItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => router.push(`/results/${item.id}`)}
            >
              <Card>
                <View className="flex-row items-center">
                  <View className="flex-1">
                    <Text className="font-semibold text-ink">{item.item_name || "Unknown Item"}</Text>
                    <Text className="text-muted text-sm">{item.brand} · {item.category}</Text>
                  </View>
                  <Text className="text-primary font-bold">
                    {item.suggested_price ? formatPrice(item.suggested_price) : "—"}
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
