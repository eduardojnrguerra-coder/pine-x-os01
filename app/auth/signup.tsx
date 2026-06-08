import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { signUpWithEmailPassword } from "@/src/lib/supabase/auth";
import { isSupabaseConfigured } from "@/src/lib/supabase/client";
import { useApp } from "@/src/state/AppContext";

export default function SignupScreen() {
  const { setCloudAccount, updateBusinessProfile, updateSubscription, updateReferralInfo } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);

  async function signup() {
    if (!email.trim() || password.length < 6 || !businessName.trim()) {
      Alert.alert("Check details", "Add an email, a password of at least 6 characters, and a business name.");
      return;
    }
    setLoading(true);
    try {
      const result = await signUpWithEmailPassword(email.trim(), password);
      if (!result.ok || !result.userId) {
        Alert.alert("Signup failed", result.message);
        return;
      }
      const businessId = `business-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setCloudAccount({ userId: result.userId, email: result.email ?? email.trim(), businessId, businessName: businessName.trim(), supabaseConfigured: isSupabaseConfigured() });
      updateBusinessProfile({ ownerName: ownerName.trim(), businessName: businessName.trim(), email: email.trim() });
      updateSubscription({ planId: "free", status: "free", provider: "mock", userId: result.userId, businessId });
      updateReferralInfo({
        referralCode: businessName.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 10) || "POCKETOS",
        referralLink: `https://pocket.pinexsystems.co.za/join?ref=${encodeURIComponent((businessName.trim() || "POCKETOS").toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 10))}`,
        referredUsers: [],
        rewardEarned: false
      });
      Alert.alert("Account created", "Your Free plan, business profile, settings, AI style, and referral placeholder are ready.", [
        { text: "OK", onPress: () => router.replace("/(tabs)" as never) }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Cloud Account</Text>
      <Text tone="headline">Create account</Text>
      <Text tone="muted">Start a real cloud account. Existing demo data stays on this phone unless you choose to move it later.</Text>
      <Card>
        <Field label="Your name" value={ownerName} onChangeText={setOwnerName} />
        <Field label="Business name" value={businessName} onChangeText={setBusinessName} />
        <Field label="Email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <Field label="Password" value={password} secureTextEntry onChangeText={setPassword} />
        <Button title="Create account" icon="person-add-outline" loading={loading} onPress={signup} />
        <Button title="Log in instead" icon="log-in-outline" variant="secondary" onPress={() => router.push("/auth/login" as never)} />
      </Card>
      {!isSupabaseConfigured() ? <Text tone="muted">Supabase env vars are empty, so this creates a local mock-cloud account for testing.</Text> : null}
    </Screen>
  );
}

