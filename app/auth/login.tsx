import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { loginWithEmailPassword } from "@/src/lib/supabase/auth";
import { isSupabaseConfigured } from "@/src/lib/supabase/client";
import { useApp } from "@/src/state/AppContext";

export default function LoginScreen() {
  const { setCloudAccount } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Add email and password", "Enter your email and password to log in.");
      return;
    }
    setLoading(true);
    try {
      const result = await loginWithEmailPassword(email.trim(), password);
      if (!result.ok || !result.userId) {
        Alert.alert("Login failed", result.message);
        return;
      }
      setCloudAccount({ userId: result.userId, email: result.email ?? email.trim(), businessName: "My Business", supabaseConfigured: isSupabaseConfigured() });
      Alert.alert("Logged in", result.message, [{ text: "OK", onPress: () => router.replace("/(tabs)/settings" as never) }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Cloud Account</Text>
      <Text tone="headline">Log in</Text>
      <Text tone="muted">Cloud accounts are kept separate from demo data. Demo data is never uploaded without your confirmation.</Text>
      <Card>
        <Field label="Email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <Field label="Password" value={password} secureTextEntry onChangeText={setPassword} />
        <Button title="Log in" icon="log-in-outline" loading={loading} onPress={login} />
        <Button title="Create account" icon="person-add-outline" variant="secondary" onPress={() => router.push("/auth/signup" as never)} />
        <Button title="Forgot password" icon="help-circle-outline" variant="ghost" onPress={() => router.push("/auth/forgot-password" as never)} />
      </Card>
      {!isSupabaseConfigured() ? <Text tone="muted">Supabase env vars are empty, so this uses local mock-cloud mode for testing.</Text> : null}
    </Screen>
  );
}

