import { View, Text } from "react-native";

interface StatCardProps {
  label: string;
  value: string;
  icon?: string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <View className="bg-card rounded-xl p-3 flex-1 border border-border items-center">
      <Text className="text-xl font-bold text-ink">{value}</Text>
      <Text className="text-xs text-muted mt-1">{label}</Text>
    </View>
  );
}
