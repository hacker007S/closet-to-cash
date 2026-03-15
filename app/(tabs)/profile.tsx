import { View, Text, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";
import { useItems } from "../../hooks/useItems";
import { useEffect } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { formatPrice } from "../../lib/utils";

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const { stats, fetchStats } = useItems();

  useEffect(() => { fetchStats(); }, []);

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: signOut },
    ]);
  };

  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="p-5 pb-10">
      {/* Profile header */}
      <View className="items-center mb-6">
        <View className="w-20 h-20 rounded-full bg-primary-light items-center justify-center mb-3">
          <Ionicons name="person" size={36} color="#6C47FF" />
        </View>
        <Text className="text-xl font-bold text-ink">
          {profile?.display_name || "User"}
        </Text>
        <Text className="text-muted text-sm">{user?.email}</Text>
        <View className="bg-primary-light px-4 py-1 rounded-full mt-2">
          <Text className="text-primary font-semibold text-sm capitalize">
            {profile?.subscription_tier || "Free"} Plan
          </Text>
        </View>
      </View>

      {/* Stats */}
      <Card className="mb-4">
        <Text className="font-bold text-ink mb-3">Your Stats</Text>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-2xl font-bold text-ink">{stats.totalScanned}</Text>
            <Text className="text-muted text-xs">Scanned</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-sell">{formatPrice(stats.totalEarned)}</Text>
            <Text className="text-muted text-xs">Earned</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-ink">{stats.totalSold}</Text>
            <Text className="text-muted text-xs">Sold</Text>
          </View>
        </View>
      </Card>

      {/* Scan usage */}
      <Card className="mb-4">
        <Text className="font-bold text-ink mb-2">Monthly Scans</Text>
        <Text className="text-muted text-sm">
          {profile?.scans_this_month || 0} / 5 free scans used
        </Text>
        <View className="bg-gray-200 rounded-full h-2 mt-2">
          <View
            className="bg-primary rounded-full h-2"
            style={{ width: `${Math.min(((profile?.scans_this_month || 0) / 5) * 100, 100)}%` }}
          />
        </View>
      </Card>

      {/* Upgrade CTA */}
      {profile?.subscription_tier === "free" && (
        <Card className="mb-4 bg-primary-light border-primary">
          <Text className="font-bold text-primary mb-1">Upgrade to Pro</Text>
          <Text className="text-muted text-sm mb-3">
            Unlimited scans, premium photo enhancement, detailed analytics
          </Text>
          <Button title="$7.99/month" onPress={() => Alert.alert("Coming Soon", "Pro subscriptions launch soon!")} />
        </Card>
      )}

      {/* Sign out */}
      <View className="mt-4">
        <Button title="Sign Out" variant="outline" onPress={handleSignOut} />
      </View>
    </ScrollView>
  );
}
