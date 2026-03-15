import { View, Text, TextInput, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui/Button";

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }
    try {
      setLoading(true);
      await signUp(email, password, name);
      Alert.alert("Success", "Check your email to confirm your account.");
    } catch (err: any) {
      Alert.alert("Signup Failed", err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-bg" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View className="flex-1 justify-center px-6">
        <View className="items-center mb-10">
          <View className="w-20 h-20 bg-primary rounded-2xl items-center justify-center mb-4">
            <Ionicons name="cash-outline" size={40} color="#fff" />
          </View>
          <Text className="text-3xl font-bold text-ink">Create Account</Text>
          <Text className="text-muted mt-1">Start finding hidden cash</Text>
        </View>

        <TextInput
          className="bg-card border border-border rounded-xl px-4 py-4 mb-3 text-ink"
          placeholder="Full Name"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
        />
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
          placeholder="Password (min 6 characters)"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Button title="Sign Up" onPress={handleSignup} loading={loading} />

        <View className="flex-row justify-center mt-6">
          <Text className="text-muted">Already have an account? </Text>
          <Text className="text-primary font-semibold" onPress={() => router.back()}>
            Log In
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
