import {
  View, Text, ScrollView, TextInput, Image,
  ActivityIndicator, Alert, Platform, TouchableOpacity,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { supabase, Item } from "../../lib/supabase";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

const CATEGORIES = ["Clothing", "Shoes", "Electronics", "Bags", "Watches", "Jewelry", "Home", "Accessories", "Other"];
const CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"];
const RECOMMENDATIONS = ["sell", "keep", "donate"];

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [item, setItem] = useState<Item | null>(null);

  // Form fields
  const [itemName, setItemName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("Other");
  const [condition, setCondition] = useState("Good");
  const [priceLow, setPriceLow] = useState("");
  const [priceHigh, setPriceHigh] = useState("");
  const [suggestedPrice, setSuggestedPrice] = useState("");
  const [recommendation, setRecommendation] = useState("sell");
  const [recommendationReason, setRecommendationReason] = useState("");
  const [listingTitle, setListingTitle] = useState("");
  const [listingDescription, setListingDescription] = useState("");

  useEffect(() => {
    loadItem();
  }, [id]);

  async function loadItem() {
    try {
      const { data, error } = await supabase
        .from("items").select("*").eq("id", id).single();
      if (error) throw error;
      setItem(data);
      // Populate form
      setItemName(data.item_name || "");
      setBrand(data.brand || "");
      setCategory(data.category || "Other");
      setCondition(data.condition || "Good");
      setPriceLow(data.price_low?.toString() || "");
      setPriceHigh(data.price_high?.toString() || "");
      setSuggestedPrice(data.suggested_price?.toString() || "");
      setRecommendation(data.recommendation || "sell");
      setRecommendationReason(data.recommendation_reason || "");
      setListingTitle(data.listing_title || "");
      setListingDescription(data.listing_description || "");
    } catch (err: any) {
      const msg = err.message || "Failed to load item";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      router.back();
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!itemName.trim()) {
      const msg = "Item name is required";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
      return;
    }
    try {
      setSaving(true);
      const updates = {
        item_name: itemName.trim(),
        brand: brand.trim() || null,
        category,
        condition,
        price_low: priceLow ? parseFloat(priceLow) : null,
        price_high: priceHigh ? parseFloat(priceHigh) : null,
        suggested_price: suggestedPrice ? parseFloat(suggestedPrice) : null,
        recommendation,
        recommendation_reason: recommendationReason.trim() || null,
        listing_title: listingTitle.trim() || null,
        listing_description: listingDescription.trim() || null,
      };

      const { error: updateError } = await supabase
        .from("items").update(updates).eq("id", id);
      if (updateError) throw updateError;

      router.back();
    } catch (err: any) {
      const msg = err.message || "Failed to save";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color="#6C47FF" />
      </View>
    );
  }

  const inputStyle = "bg-card border border-border rounded-xl px-4 py-3 text-ink";

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="pb-10">
      {/* Header with image */}
      {item?.image_url && (
        <Image source={{ uri: item.image_url }} className="w-full h-48" resizeMode="cover" />
      )}

      <View className="px-5 pt-5">
        <Text className="text-2xl font-bold text-ink mb-5">Edit Item</Text>

        {/* Item Name */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Item Name *</Text>
          <TextInput
            className={inputStyle}
            value={itemName}
            onChangeText={setItemName}
            placeholder="e.g. Vintage Denim Jacket"
            placeholderTextColor="#999"
          />
        </Card>

        {/* Brand */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Brand</Text>
          <TextInput
            className={inputStyle}
            value={brand}
            onChangeText={setBrand}
            placeholder="e.g. Nike, Levi's"
            placeholderTextColor="#999"
          />
        </Card>

        {/* Category */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ flexDirection: "row", gap: 8 }}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity key={cat} onPress={() => setCategory(cat)}
                style={{
                  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                  backgroundColor: category === cat ? "#6C47FF" : "#FFFFFF",
                  borderWidth: 1, borderColor: category === cat ? "#6C47FF" : "#E5E7EB",
                }}>
                <Text style={{ fontSize: 13, fontWeight: "600",
                  color: category === cat ? "#FFF" : "#555" }}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        {/* Condition */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Condition</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ flexDirection: "row", gap: 8 }}>
            {CONDITIONS.map((cond) => (
              <TouchableOpacity key={cond} onPress={() => setCondition(cond)}
                style={{
                  paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
                  backgroundColor: condition === cond ? "#6C47FF" : "#FFFFFF",
                  borderWidth: 1, borderColor: condition === cond ? "#6C47FF" : "#E5E7EB",
                }}>
                <Text style={{ fontSize: 13, fontWeight: "600",
                  color: condition === cond ? "#FFF" : "#555" }}>{cond}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        {/* Pricing */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Pricing</Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-muted text-xs mb-1">Low ($)</Text>
              <TextInput className={inputStyle} value={priceLow}
                onChangeText={setPriceLow} keyboardType="numeric" placeholder="0" placeholderTextColor="#999" />
            </View>
            <View className="flex-1">
              <Text className="text-muted text-xs mb-1">High ($)</Text>
              <TextInput className={inputStyle} value={priceHigh}
                onChangeText={setPriceHigh} keyboardType="numeric" placeholder="0" placeholderTextColor="#999" />
            </View>
            <View className="flex-1">
              <Text className="text-muted text-xs mb-1">Suggested ($)</Text>
              <TextInput className={inputStyle} value={suggestedPrice}
                onChangeText={setSuggestedPrice} keyboardType="numeric" placeholder="0" placeholderTextColor="#999" />
            </View>
          </View>
        </Card>

        {/* Recommendation */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Recommendation</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {RECOMMENDATIONS.map((rec) => {
              const colors: Record<string, { bg: string; text: string; border: string }> = {
                sell: { bg: "#DCFCE7", text: "#166534", border: "#16A34A" },
                keep: { bg: "#DBEAFE", text: "#1E40AF", border: "#3B82F6" },
                donate: { bg: "#FEF3C7", text: "#92400E", border: "#F59E0B" },
              };
              const c = colors[rec] || colors.sell;
              const selected = recommendation === rec;
              return (
                <TouchableOpacity key={rec} onPress={() => setRecommendation(rec)}
                  style={{
                    flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: "center",
                    backgroundColor: selected ? c.bg : "#FFF",
                    borderWidth: 2, borderColor: selected ? c.border : "#E5E7EB",
                  }}>
                  <Text style={{ fontWeight: "700", fontSize: 13, textTransform: "capitalize",
                    color: selected ? c.text : "#888" }}>{rec}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextInput className={`${inputStyle} mt-3`} value={recommendationReason}
            onChangeText={setRecommendationReason} placeholder="Reason for recommendation..."
            placeholderTextColor="#999" multiline numberOfLines={2} />
        </Card>

        {/* Listing Info */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-2">Listing Title</Text>
          <TextInput className={inputStyle} value={listingTitle}
            onChangeText={setListingTitle} placeholder="Marketplace listing title"
            placeholderTextColor="#999" />
          <Text className="text-muted text-sm mb-2 mt-3">Listing Description</Text>
          <TextInput className={inputStyle} value={listingDescription}
            onChangeText={setListingDescription} placeholder="Detailed description..."
            placeholderTextColor="#999" multiline numberOfLines={4}
            style={{ minHeight: 100, textAlignVertical: "top" }} />
        </Card>

        {/* Save / Cancel */}
        <View className="gap-3 mt-2">
          <Button title={saving ? "Saving..." : "Save Changes"} onPress={handleSave} loading={saving} />
          <Button title="Cancel" variant="outline" onPress={() => router.back()} />
        </View>
      </View>
    </ScrollView>
  );
}
