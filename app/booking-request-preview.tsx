import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { publicProfileUrl } from "@/src/lib/growth/publicBusinessProfile";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function BookingRequestPreview() {
  const { state, savePublicRequest } = useApp();
  const profile = state.publicBusinessProfile;
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceNeeded, setServiceNeeded] = useState(profile.services[0] ?? "");
  const [preferredDate, setPreferredDate] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");

  function submit() {
    if (!customerName.trim() || !customerPhone.trim() || !serviceNeeded.trim()) {
      Alert.alert("Add request details", "Name, phone, and service needed are required.");
      return;
    }
    savePublicRequest({
      businessId: state.businessId,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      serviceNeeded: serviceNeeded.trim(),
      preferredDate: preferredDate.trim(),
      address: address.trim(),
      message: message.trim(),
      photoPlaceholder: "Photo upload placeholder"
    });
    trackGrowthEvent("public_request_submitted", { screen: "booking_request_preview", entityType: "growth" }).catch(() => undefined);
    Alert.alert("Request sent", "Request sent. The business will contact you soon.", [
      { text: "OK", onPress: () => router.back() }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Booking Request Preview</Text>
      <Text tone="headline">Request work from {profile.businessName}</Text>
      <Text tone="muted">Future public URL: {publicProfileUrl(profile.slug)}?request=booking</Text>

      <Card>
        <Field label="Name" value={customerName} onChangeText={setCustomerName} />
        <Field label="Phone / WhatsApp" value={customerPhone} keyboardType="phone-pad" onChangeText={setCustomerPhone} />
        <Field label="Service needed" value={serviceNeeded} onChangeText={setServiceNeeded} />
        <Field label="Preferred date" value={preferredDate} onChangeText={setPreferredDate} />
        <Field label="Address / location" value={address} onChangeText={setAddress} />
        <Field label="Message" value={message} multiline style={styles.textArea} onChangeText={setMessage} />
        <View style={styles.photoPlaceholder}>
          <Text tone="title">Photo placeholder</Text>
          <Text tone="muted">Customers will be able to add a photo once public backend storage is connected.</Text>
        </View>
        <Button title="Send Request" icon="send-outline" onPress={submit} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  textArea: { minHeight: 104, paddingTop: spacing.md, textAlignVertical: "top" },
  photoPlaceholder: {
    gap: spacing.xs,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  }
});
