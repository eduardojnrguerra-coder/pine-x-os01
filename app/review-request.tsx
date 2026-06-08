import { useMemo } from "react";
import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { canRemoveBranding } from "@/src/lib/billing/usageLimits";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { mergePublicProfileWithBusinessProfile } from "@/src/lib/growth/publicBusinessProfile";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function ReviewRequestScreen() {
  const { jobId, customerId } = useLocalSearchParams<{ jobId?: string; customerId?: string }>();
  const { state, saveReviewRequest, saveShareEvent } = useApp();
  const job = state.jobs.find((item) => item.id === jobId);
  const customer = state.customers.find((item) => item.id === (customerId ?? job?.customerId));
  const profile = mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId);
  const firstName = (customer?.name ?? "there").split(" ")[0];
  const message = useMemo(() => [
    `Hi ${firstName}, thank you for choosing ${profile.businessName}. If you were happy with the work, would you mind leaving us a quick review? It really helps our small business.`,
    "",
    profile.reviewLink || "Add your Google review link in Settings -> Public Business Profile.",
    "",
    !canRemoveBranding(state) ? "Sent through Pine X Pocket OS" : ""
  ].filter(Boolean).join("\n"), [firstName, profile.businessName, profile.reviewLink, state.currentPlan]);

  function save(channel: "whatsapp" | "copy" | "saved") {
    const sentAt = channel === "saved" ? undefined : new Date().toISOString();
    const shareChannel = channel === "whatsapp" ? "whatsapp" : "copy";
    saveReviewRequest({
      customerId: customer?.id,
      jobId: job?.id,
      channel,
      message,
      status: channel === "saved" ? "saved" : "sent",
      sentAt
    });
    saveShareEvent({ type: "review_request", target: job?.id ?? customer?.id ?? "review", channel: shareChannel });
    trackGrowthEvent("review_request_sent", { screen: "review_request", entityType: "review", source: channel }).catch(() => undefined);
  }

  function sendWhatsApp() {
    if (!profile.reviewLink) {
      Alert.alert("Add review link", "Add your Google review link in Public Business Profile first.", [
        { text: "Add link", onPress: () => router.push("/settings/public-business-profile" as never) },
        { text: "Not now", style: "cancel" }
      ]);
      return;
    }
    save("whatsapp");
    const phone = (customer?.whatsapp || customer?.phone || "").replace(/\D/g, "");
    Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`)
      .catch(() => Share.share({ message }));
  }

  function copyMessage() {
    save("copy");
    Share.share({ message }).catch(() => undefined);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Review Request</Text>
      <Text tone="headline">Ask for a review?</Text>
      <Text tone="muted">A good review helps your small business look professional and win the next job.</Text>

      <Card>
        <Text tone="title">Message preview</Text>
        <Text>{message}</Text>
      </Card>

      <Card>
        <Text tone="title">Review dashboard</Text>
        <Info label="Review requests sent" value={state.reviewRequests.filter((item) => item.status === "sent").length} />
        <Info label="Saved for later" value={state.reviewRequests.filter((item) => item.status === "saved").length} />
        {!profile.reviewLink ? <Text tone="muted">Add your Google review link to make WhatsApp requests faster.</Text> : null}
      </Card>

      <Button title="Send WhatsApp review request" icon="logo-whatsapp" onPress={sendWhatsApp} />
      <Button title="Copy message" icon="copy-outline" variant="secondary" onPress={copyMessage} />
      <Button title="Save for later" icon="bookmark-outline" variant="secondary" onPress={() => {
        save("saved");
        Alert.alert("Saved", "Review request saved for later.");
      }} />
      <Button title="Create testimonial card" icon="star-outline" variant="ghost" onPress={() => router.push("/testimonial-card" as never)} />
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.infoRow}>
      <Text>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  infoValue: {
    color: colors.ink,
    fontWeight: "900"
  }
});
