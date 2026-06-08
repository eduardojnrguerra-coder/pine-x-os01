import { Linking, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { buildMailtoUrl } from "@/src/lib/customAutomationRequests";
import { colors, spacing } from "@/src/theme";

type PineXAutomationPromptProps = {
  title: string;
  copy: string;
  locationInApp: string;
  prefill?: string;
  compact?: boolean;
  secondaryLabel?: string;
};

export function PineXAutomationPrompt({
  title,
  copy,
  locationInApp,
  prefill,
  compact = false,
  secondaryLabel = "Request a Quick Automation"
}: PineXAutomationPromptProps) {
  const route = `/settings/custom-automation-request?locationInApp=${encodeURIComponent(locationInApp)}${prefill ? `&prefill=${encodeURIComponent(prefill)}` : ""}`;

  function openRequestForm() {
    trackGrowthEvent("automation_request_started", {
      screen: locationInApp,
      entityType: "automation",
      source: "quick_automation_prompt"
    }).catch(() => undefined);
    router.push(route as never);
  }

  return (
    <Card style={[styles.card, compact && styles.compactCard]}>
      <Text tone="label" style={styles.label}>Quick Automation</Text>
      <Text tone="title">{title}</Text>
      <Text tone="muted">{copy}</Text>
      <Text tone="muted">Pocket OS runs your day. Pine X Systems runs your business.</Text>
      <View style={styles.actions}>
        <Button title={secondaryLabel} icon="construct-outline" variant="secondary" size={compact ? "small" : "normal"} onPress={openRequestForm} />
        <Button title="Book a Setup Call" icon="calendar-outline" variant="ghost" size={compact ? "small" : "normal"} onPress={() => Linking.openURL(buildMailtoUrl())} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    borderColor: "#D7D2C6",
    backgroundColor: "#FCFBF7"
  },
  compactCard: {
    padding: spacing.md
  },
  label: {
    color: colors.gold
  },
  actions: {
    gap: spacing.sm
  }
});
