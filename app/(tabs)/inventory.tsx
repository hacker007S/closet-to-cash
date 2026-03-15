import { View, Text, ScrollView, TouchableOpacity, TextInput, Image, RefreshControl, FlatList, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useItems } from "../../hooks/useItems";
import { supabase } from "../../lib/supabase";
import { Badge } from "../../components/ui/Badge";
import { formatPrice } from "../../lib/utils";

const CATEGORIES = ["All", "Clothing", "Shoes", "Electronics", "Bags", "Watches", "Home", "Other"];

export default function InventoryScreen() {
  const router = useRouter();
  const { items, loading, fetchItems } = useItems();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => {
    fetchItems({
      search,
      category: category === "All" ? "all" : category.toLowerCase(),
      status: "all",
    });
  }, [search, category]);

  async function handleDeleteItem(itemId: string) {
    const doDelete = async () => {
      try {
        await supabase.from("items").delete().eq("id", itemId);
        fetchItems({ search, category: category === "All" ? "all" : category.toLowerCase(), status: "all" });
      } catch (err: any) {
        const msg = err.message || "Failed to delete";
        Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      }
    };
    if (Platform.OS === "web") {
      if (window.confirm("Delete this item?")) await doDelete();
    } else {
      Alert.alert("Delete", "Delete this item?", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: doDelete },
      ]);
    }
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchItems({
      search,
      category: category === "All" ? "all" : category.toLowerCase(),
      status: "all",
    });
    setRefreshing(false);
  }, [search, category]);

  return (
    <View className="flex-1 bg-bg">
      {/* Search */}
      <View className="px-5 pt-4">
        <View className="flex-row items-center bg-card border border-border rounded-xl px-4 py-3">
          <Ionicons name="search" size={18} color="#999" />
          <TextInput
            className="flex-1 ml-2 text-ink"
            placeholder="Search by name or brand..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>
      {/* Category filter - horizontal pill row */}
      <View className="py-3 px-5">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ flexDirection: "row", gap: 8 }}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setCategory(cat)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: category === cat ? "#6C47FF" : "#FFFFFF",
                borderWidth: 1,
                borderColor: category === cat ? "#6C47FF" : "#E5E7EB",
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: category === cat ? "#FFFFFF" : "#555555",
                }}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {/* Add Item FAB */}
      <TouchableOpacity
        onPress={() => router.push("/add")}
        style={{
          position: "absolute", bottom: 24, right: 20, zIndex: 10,
          width: 56, height: 56, borderRadius: 28,
          backgroundColor: "#6C47FF", alignItems: "center", justifyContent: "center",
          shadowColor: "#6C47FF", shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
        }}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Items grid */}
      <ScrollView
        className="flex-1 px-5"
        contentContainerClassName="pb-10"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C47FF" />
        }
      >
        {items.length === 0 ? (
          <View className="items-center py-16">
            <Ionicons name="cube-outline" size={56} color="#ccc" />
            <Text className="text-muted mt-3 text-center">
              {search
                ? "No items match your search"
                : "No items yet. Scan something to get started!"}
            </Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap gap-3">
            {items.map((item) => (
              <TouchableOpacity
                key={item.id}
                className="bg-card rounded-xl border border-border overflow-hidden"
                style={{ width: "48%" }}
                onPress={() => router.push(`/results/${item.id}`)}
              >
                {item.image_url ? (
                  <Image
                    source={{ uri: item.image_url }}
                    className="w-full h-36"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-full h-36 bg-gray-100 items-center justify-center">
                    <Ionicons name="image-outline" size={32} color="#ccc" />
                  </View>
                )}                <View className="p-3">
                  <Text className="font-semibold text-ink text-sm" numberOfLines={1}>
                    {item.item_name || "Unknown"}
                  </Text>
                  <Text className="text-muted text-xs mt-0.5" numberOfLines={1}>
                    {item.brand || "Unknown brand"}
                  </Text>
                  <View className="flex-row items-center justify-between mt-2">
                    <Text className="text-primary font-bold text-sm">
                      {item.suggested_price ? formatPrice(item.suggested_price) : "—"}
                    </Text>
                    {item.recommendation && <Badge type={item.recommendation} />}
                  </View>
                  {/* Edit / Delete row */}
                  <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 8 }}>
                    <TouchableOpacity
                      onPress={(e) => { e.stopPropagation(); router.push(`/edit/${item.id}`); }}
                      hitSlop={8}
                    >
                      <Ionicons name="create-outline" size={18} color="#6C47FF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={(e) => { e.stopPropagation(); handleDeleteItem(item.id); }}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}