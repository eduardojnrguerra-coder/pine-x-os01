import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { mergePublicProfileWithBusinessProfile } from "@/src/lib/growth/publicBusinessProfile";
import { syncPublicRequest } from "@/src/lib/supabase/sync";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function PublicRequestDemo() {
  const { state, savePublicRequest } = useApp();
  const profile = mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState(profile.services[0] ?? "");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");

  async function submit() {
    if (!customerName.trim() || !customerPhone.trim() || !serviceNeeded.trim()) {
      Alert.alert("Add request details", "Name, phone, and service needed are required.");
      return;
    }
    const request = {
      id: `public-request-${Date.now()}`,
      businessId: state.businessId,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      serviceNeeded: serviceNeeded.trim(),
      address: address.trim(),
      preferredDate: preferredDate.trim(),
      message: message.trim(),
      photoPlaceholder: "Photo upload placeholder",
      status: "new" as const,
      createdAt: new Date().toISOString()
    };
    savePublicRequest(request);
    await syncPublicRequest(request).catch(() => undefined);
    trackGrowthEvent("public_request_submitted", { screen: "public_request_demo", entityType: "growth" }).catch(() => undefined);
    Alert.alert("Request received", "This request is saved in Pocket OS and can become a job or quote later.", [
      { text: "OK", onPress: () => router.back() }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Customer request form</Text>
      <Text tone="headline">{profile.businessName}</Text>
      <Text tone="muted">Future public endpoint: POST /public-requests</Text>

      <Card>
        <Field label="Name" value={customerName} onChangeText={setCustomerName} />
        <Field label="Phone" value={customerPhone} keyboardType="phone-pad" onChangeText={setCustomerPhone} />
        <Field label="Service needed" value={serviceNeeded} onChangeText={setServiceNeeded} />
        <Field label="Address / location" value={address} onChangeText={setAddress} />
        <Field label="Preferred date" value={preferredDate} onChangeText={setPreferredDate} />
        <Field label="Message" value={message} multiline onChangeText={setMessage} style={styles.textArea} />
        <View style={styles.photoPlaceholder}>
          <Text tone="title">Photo placeholder</Text>
          <Text tone="muted">Photo upload can connect here once public backend storage is ready.</Text>
        </View>
        <Button title="Submit request" icon="send-outline" onPress={submit} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  textArea: {
    minHeight: 104,
    paddingTop: spacing.md,
    textAlignVertical: "top"
  },
  photoPlaceholder: {
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  }
});
