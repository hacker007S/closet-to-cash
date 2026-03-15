import { View, Text } from "react-native";

interface BadgeProps {
  type: "sell" | "keep" | "donate";
  size?: "sm" | "lg";
}

const CONFIG = {
  sell: { bg: "bg-sell-light", text: "text-sell", label: "SELL" },
  keep: { bg: "bg-keep-light", text: "text-keep", label: "KEEP" },
  donate: { bg: "bg-donate-light", text: "text-donate", label: "DONATE" },
};

export function Badge({ type, size = "sm" }: BadgeProps) {
  const { bg, text, label } = CONFIG[type] || CONFIG.sell;
  const sizeStyle = size === "lg" ? "px-6 py-3" : "px-3 py-1";
  const textSize = size === "lg" ? "text-lg" : "text-xs";

  return (
    <View className={`${bg} ${sizeStyle} rounded-full self-start`}>
      <Text className={`${text} ${textSize} font-bold`}>{label}</Text>
    </View>
  );
}
