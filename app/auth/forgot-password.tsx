import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { sendPasswordReset } from "@/src/lib/supabase/auth";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function reset() {
    if (!email.trim()) {
      Alert.alert("Add email", "Enter the email for your Pocket OS account.");
      return;
    }
    setLoading(true);
    try {
      const result = await sendPasswordReset(email.trim());
      Alert.alert(result.ok ? "Password reset" : "Could not send reset", result.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Cloud Account</Text>
      <Text tone="headline">Reset password</Text>
      <Text tone="muted">Password reset is connected when Supabase email settings are configured.</Text>
      <Card>
        <Field label="Email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <Button title="Send reset link" icon="mail-outline" loading={loading} onPress={reset} />
      </Card>
    </Screen>
  );
}

