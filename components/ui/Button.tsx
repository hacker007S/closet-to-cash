import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title, onPress, variant = "primary",
  loading = false, disabled = false, fullWidth = true,
}: ButtonProps) {
  const baseStyle = "py-4 px-6 rounded-xl items-center justify-center flex-row";
  const widthStyle = fullWidth ? "w-full" : "";
  const variantStyles = {
    primary: "bg-primary",
    secondary: "bg-gray-100",
    outline: "border-2 border-primary bg-transparent",
  };
  const textStyles = {
    primary: "text-white font-semibold text-base",
    secondary: "text-ink font-semibold text-base",
    outline: "text-primary font-semibold text-base",
  };
  const disabledStyle = disabled || loading ? "opacity-50" : "";

  return (
    <TouchableOpacity
      className={`${baseStyle} ${widthStyle} ${variantStyles[variant]} ${disabledStyle}`}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading && <ActivityIndicator color={variant === "primary" ? "#fff" : "#6C47FF"} className="mr-2" />}
      <Text className={textStyles[variant]}>{title}</Text>
    </TouchableOpacity>
  );
}
