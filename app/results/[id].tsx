import { View, Text, ScrollView, Image, ActivityIndicator, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { supabase, Item } from "../../lib/supabase";
import { scanItem, AIScanResult } from "../../lib/ai";
import { imageToBase64, formatPriceRange, formatPrice } from "../../lib/utils";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { getPendingImage } from "../../lib/scanStore";

export default function ResultsScreen() {
  const { id, imageUri: paramImageUri, fromScan } = useLocalSearchParams<{
    id: string; imageUri?: string; fromScan?: string;
  }>();
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id === "new") {
      const imageUri = fromScan ? getPendingImage() : paramImageUri;
      if (imageUri) {
        performScan(imageUri);
      } else {
        setError("No image provided. Please try scanning again.");
        setLoading(false);
      }
    } else {
      loadExistingItem(id);
    }
  }, [id]);

  async function loadExistingItem(itemId: string) {
    try {
      const { data, error: fetchError } = await supabase
        .from("items").select("*").eq("id", itemId).single();
      if (fetchError) throw fetchError;
      setItem(data);
    } catch (err: any) {
      setError(err.message || "Failed to load item");
    } finally {
      setLoading(false);
    }
  }

  async function performScan(uri: string) {
    try {
      setLoading(true);
      setError(null);

      let blob: Blob;
      if (uri.startsWith("data:")) {
        const res = await fetch(uri);
        blob = await res.blob();
      } else {
        const res = await fetch(uri);
        blob = await res.blob();
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileName = `${user.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("item-images").upload(fileName, blob, { contentType: "image/jpeg" });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("item-images").getPublicUrl(fileName);
      const imageUrl = urlData.publicUrl;

      const base64 = await imageToBase64(uri);
      const result: AIScanResult = await scanItem(base64);

      const { data: newItem, error: insertError } = await supabase.from("items").insert({
        user_id: user?.id,
        image_url: imageUrl,
        item_name: result.item_name,
        brand: result.brand,
        category: result.category,
        condition: result.condition,
        price_low: result.price_estimate.low,
        price_high: result.price_estimate.high,
        suggested_price: result.price_estimate.suggested,
        recommendation: result.recommendation,
        recommendation_reason: result.recommendation_reason,
        listing_title: result.listing.title,
        listing_description: result.listing.description,
        listing_tags: result.listing.tags,
        recommended_platform: result.best_platform,
        platform_reason: result.platform_reason,
        ai_raw_response: result as unknown as Record<string, unknown>,
      }).select().single();

      if (insertError) throw insertError;
      await supabase.rpc("increment_scan_count", { user_id: user?.id });
      setItem(newItem);
    } catch (err: any) {
      setError(err.message || "Scan failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!item) return;
    const doDelete = async () => {
      try {
        setDeleting(true);
        const { error: delError } = await supabase.from("items").delete().eq("id", item.id);
        if (delError) throw delError;
        router.replace("/(tabs)/inventory");
      } catch (err: any) {
        if (Platform.OS === "web") {
          window.alert("Failed to delete: " + (err.message || "Unknown error"));
        } else {
          Alert.alert("Error", err.message || "Failed to delete item");
        }
        setDeleting(false);
      }
    };
    if (Platform.OS === "web") {
      if (window.confirm("Delete this item? This cannot be undone.")) {
        await doDelete();
      }
    } else {
      Alert.alert("Delete Item", "Are you sure? This cannot be undone.", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: doDelete },
      ]);
    }
  }

  async function handleMarkSold() {
    if (!item) return;
    try {
      const { error: updErr } = await supabase.from("items")
        .update({ status: "sold", sold_date: new Date().toISOString() })
        .eq("id", item.id);
      if (updErr) throw updErr;
      setItem({ ...item, status: "sold" });
    } catch (err: any) {
      const msg = err.message || "Failed to update";
      Platform.OS === "web" ? window.alert(msg) : Alert.alert("Error", msg);
    }
  }

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color="#6C47FF" />
        <Text className="text-muted mt-4">Analyzing your item...</Text>
        <Text className="text-muted text-sm mt-1">This takes a few seconds</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 bg-bg items-center justify-center px-6">
        <Text className="text-xl font-bold text-ink mb-2">Oops!</Text>
        <Text className="text-muted text-center mb-6">{error}</Text>
        <Button title="Try Again" onPress={() => router.back()} />
        <Button title="Go Back" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  if (!item) return null;

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="pb-10">
      {/* Item image */}
      <Image source={{ uri: item.image_url }} className="w-full h-72" resizeMode="cover" />

      <View className="px-5 pt-5">
        {/* Item details */}
        <Card className="mb-4">
          <Text className="text-xl font-bold text-ink">{item.item_name}</Text>
          <Text className="text-muted mt-1">
            {item.brand} · {item.category} · {item.condition}
          </Text>
          {item.status === "sold" && (
            <View style={{ marginTop: 8, backgroundColor: "#D1FAE5", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, alignSelf: "flex-start" }}>
              <Text style={{ color: "#065F46", fontWeight: "600", fontSize: 12 }}>SOLD</Text>
            </View>
          )}
        </Card>

        {/* Price estimate */}
        <Card className="mb-4">
          <Text className="text-muted text-sm mb-1">Estimated Value</Text>
          <Text className="text-3xl font-bold text-ink">
            {item.price_low && item.price_high
              ? formatPriceRange(item.price_low, item.price_high) : "—"}
          </Text>
          {item.suggested_price && (
            <Text className="text-primary font-semibold mt-1">
              Suggested price: {formatPrice(item.suggested_price)}
            </Text>
          )}
        </Card>

        {/* Recommendation */}
        <Card className="mb-4 items-center py-6">
          {item.recommendation && <Badge type={item.recommendation} size="lg" />}
          <Text className="text-muted text-center mt-3 px-4">
            {item.recommendation_reason}
          </Text>
        </Card>

        {/* Actions */}
        <View className="gap-3">
          <Button
            title="Generate Listing"
            onPress={() => router.push(`/listing/${item.id}`)}
          />
          <Button
            title="Edit Item"
            variant="outline"
            onPress={() => router.push(`/edit/${item.id}`)}
          />
          {item.status !== "sold" && (
            <Button
              title="Mark as Sold"
              variant="secondary"
              onPress={handleMarkSold}
            />
          )}
          <Button title="Scan Another" variant="outline" onPress={() => router.back()} />
          <Button
            title={deleting ? "Deleting..." : "Delete Item"}
            variant="outline"
            onPress={handleDelete}
            disabled={deleting}
          />
        </View>
      </View>
    </ScrollView>
  );
}
