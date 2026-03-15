import { View, Text, TextInput, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    try {
      setLoading(true);
      await signIn(email, password);
    } catch (err: any) {
      Alert.alert("Login Failed", err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-bg" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View className="flex-1 justify-center px-6">
        {/* Logo */}
        <View className="items-center mb-10">
          <View className="w-20 h-20 bg-primary rounded-2xl items-center justify-center mb-4">
            <Ionicons name="cash-outline" size={40} color="#fff" />
          </View>
          <Text className="text-3xl font-bold text-ink">Closet to Cash</Text>
          <Text className="text-muted mt-1">Turn unused items into money</Text>
        </View>

        {/* Form */}
        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-4 mb-3 text-ink"
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-4 mb-6 text-ink"
          placeholder="Password"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button title="Log In" onPress={handleLogin} loading={loading} />

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted">Don't have an account? </Text>
          <Text className="text-primary font-semibold" onPress={() => router.push("/(auth)/signup")}>
            Sign Up
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
