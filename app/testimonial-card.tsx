import { useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function TestimonialCard() {
  const { state, saveShareEvent } = useApp();
  const [customerFirstName, setCustomerFirstName] = useState("");
  const [review, setReview] = useState("");
  const [serviceType, setServiceType] = useState("");
  const businessName = state.profile.businessName || "My Business";
  const caption = `Another completed job for ${businessName}.\nManaged with Pine X Pocket OS.`;

  function share(channel: "whatsapp" | "facebook" | "share_sheet") {
    saveShareEvent({ type: "testimonial_card", target: serviceType || "testimonial", channel });
    Share.share({ message: `${review}\n\n${caption}` }).catch(() => undefined);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Growth Engine</Text>
      <Text tone="headline">Testimonial Card</Text>
      <Text tone="muted">Turn positive feedback into a clean card you can share.</Text>

      <Card>
        <Field label="Customer first name" value={customerFirstName} onChangeText={setCustomerFirstName} />
        <Field label="Short review" value={review} multiline onChangeText={setReview} style={styles.textArea} />
        <Field label="Service type" value={serviceType} onChangeText={setServiceType} />
        <View style={styles.previewCard}>
          <BusinessLogo logo={state.profile.businessLogo} businessName={businessName} variant="square" size={52} background="dark" showFallback={false} />
          <Text tone="label" style={styles.lightLabel}>{serviceType || "Completed job"}</Text>
          <Text tone="headline" style={styles.lightText}>"{review || "Great service and professional work."}"</Text>
          <Text style={styles.lightText}>- {customerFirstName || "Customer"}</Text>
          <Text style={styles.lightMuted}>{businessName}</Text>
        </View>
      </Card>

      <Button title="Share to WhatsApp" icon="logo-whatsapp" onPress={() => share("whatsapp")} disabled={!review.trim()} />
      <Button title="Share to Facebook" icon="logo-facebook" variant="secondary" onPress={() => share("facebook")} disabled={!review.trim()} />
      <Button title="Save image" icon="image-outline" variant="secondary" onPress={() => Alert.alert("Save image placeholder", "Image export can be connected here later.")} />
      <Button title="Copy caption" icon="copy-outline" variant="secondary" onPress={() => share("share_sheet")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  textArea: {
    minHeight: 104,
    paddingTop: spacing.md,
    textAlignVertical: "top"
  },
  previewCard: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.lg,
    backgroundColor: colors.forest
  },
  lightLabel: {
    color: "#D8C38A"
  },
  lightText: {
    color: colors.surface
  },
  lightMuted: {
    color: "#EEE8DD"
  }
});
