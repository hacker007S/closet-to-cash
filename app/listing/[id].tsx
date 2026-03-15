import { View, Text, ScrollView, TextInput, Alert, Linking, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { supabase, Item } from "../../lib/supabase";
import { getRecommendations, PlatformRecommendation } from "../../lib/platforms";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [platforms, setPlatforms] = useState<PlatformRecommendation[]>([]);

  useEffect(() => {
    loadItem();
  }, [id]);

  async function loadItem() {
    const { data } = await supabase.from("items").select("*").eq("id", id).single();
    if (data) {
      setItem(data);
      setTitle(data.listing_title || "");
      setDescription(data.listing_description || "");
      setPrice(String(data.suggested_price || ""));
      setPlatforms(getRecommendations(data.category || "other", data.suggested_price || 0));
    }
  }

  async function copyListing() {
    const listing = `${title}\n\n${description}\n\nPrice: $${price}\n\nTags: ${item?.listing_tags?.join(", ") || ""}`;
    await Clipboard.setStringAsync(listing);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Copied!", `Listing copied to clipboard. Open ${platforms[0]?.name || "your marketplace"} to paste it.`);
  }

  async function openPlatform(platform: PlatformRecommendation) {
    try {
      if (platform.appScheme) {
        const canOpen = await Linking.canOpenURL(platform.appScheme);
        if (canOpen) {
          await Linking.openURL(platform.appScheme);
          return;
        }
      }
      await Linking.openURL(platform.url);
    } catch {
      await Linking.openURL(platform.url);
    }
  }

  if (!item) return null;

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="p-5 pb-10">
      {/* Listing form */}
      <Text className="text-xs font-semibold text-muted uppercase mb-2">Title</Text>
      <TextInput
        className="bg-card border border-border rounded-xl px-4 py-3 mb-4 text-ink font-semibold"
        value={title}
        onChangeText={setTitle}
      />

      <Text className="text-xs font-semibold text-muted uppercase mb-2">Description</Text>
      <TextInput
        className="bg-card border border-border rounded-xl px-4 py-3 mb-4 text-ink"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Text className="text-xs font-semibold text-muted uppercase mb-2">Price</Text>
      <TextInput
        className="bg-card border border-border rounded-xl px-4 py-3 mb-4 text-ink text-xl font-bold"
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
        placeholder="0"
      />

      {/* Tags */}
      {item.listing_tags && item.listing_tags.length > 0 && (
        <View className="mb-6">
          <Text className="text-xs font-semibold text-muted uppercase mb-2">Tags</Text>
          <View className="flex-row flex-wrap gap-2">
            {item.listing_tags.map((tag, i) => (
              <View key={i} className="bg-primary-light px-3 py-1 rounded-full">
                <Text className="text-primary text-sm">#{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Platform recommendations */}
      <Text className="text-lg font-bold text-ink mb-3">Where to Sell</Text>
      <View className="gap-3 mb-6">
        {platforms.map((platform, i) => (
          <TouchableOpacity key={i} onPress={() => openPlatform(platform)} activeOpacity={0.7}>
            <Card className={i === 0 ? "border-primary bg-primary-light" : ""}>
              <View className="flex-row items-center justify-between">
                <View className="flex-1 mr-3">
                  <View className="flex-row items-center gap-2">
                    <Text className="font-bold text-ink">{platform.name}</Text>
                    {i === 0 && (
                      <View className="bg-primary px-2 py-0.5 rounded">
                        <Text className="text-white text-xs font-bold">BEST</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-muted text-sm mt-1">{platform.reason}</Text>
                </View>
                <Ionicons name="open-outline" size={20} color="#6C47FF" />
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      {/* Actions */}
      <View className="gap-3">
        <Button title="Copy Listing" onPress={copyListing} />
        {platforms[0] && (
          <Button
            title={`Open ${platforms[0].name}`}
            variant="secondary"
            onPress={() => openPlatform(platforms[0])}
          />
        )}
        <Button
          title="Save & Close"
          variant="outline"
          onPress={() => {
            supabase.from("items").update({
              listing_title: title,
              listing_description: description,
              suggested_price: parseFloat(price) || item.suggested_price,
              status: "listed",
            }).eq("id", id);
            router.back();
          }}
        />
      </View>
    </ScrollView>
  );
}
