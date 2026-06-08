import { Linking, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { automationExampleCards, buildMailtoUrl } from "@/src/lib/customAutomationRequests";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function CustomAutomationsScreen() {
  const { state } = useApp();
  const activeRequests = (state.automationRequests ?? []).filter((request) => request.status === "completed" || request.status === "in_progress");

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>

      <Text tone="label">Pine X Systems</Text>
      <View style={styles.helpHeader}>
        <Text tone="headline">Request a Quick Automation</Text>
        <HelpIcon articleId="quick_automation" />
      </View>
      <Text>Need Pocket OS to work exactly the way your business does?</Text>
      <Text tone="muted">Pine X Systems can build quick automations and custom integrations for your business, from simple reminders to custom workflows and reports.</Text>

      <Card style={styles.heroCard}>
        <Text tone="title" style={styles.heroText}>Pocket OS runs your day. Pine X Systems runs your business.</Text>
        <Text style={styles.heroSubtext}>Quick automations are usually paid upfront. Larger integrations may require a deposit before work starts.</Text>
      </Card>

      {activeRequests.length ? (
        <Card>
          <Text tone="title">Your custom automation is active</Text>
          {activeRequests.slice(0, 3).map((request) => (
            <View key={request.id} style={styles.requestRow}>
              <View style={styles.grow}>
                <Text>{request.title}</Text>
                <Text tone="muted">{request.estimatedPriceRange}</Text>
              </View>
              <Text tone="muted">{request.status.replace("_", " ")}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      <View style={styles.priceGrid}>
        <PricingCard
          title="Quick Automation"
          price="From R2,500 once-off"
          copy="For simple reminders, follow-ups, status messages, small workflows, and admin automations."
        />
        <PricingCard
          title="Custom Integration"
          price="From R5,000 once-off"
          copy="For connecting Pocket OS to spreadsheets, emails, WhatsApp workflows, booking tools, reports, or external systems."
        />
        <PricingCard
          title="Full Custom System"
          price="From R10,000+"
          copy="For businesses that need a complete custom operating system built around their workflow."
        />
      </View>

      <Card>
        <Text tone="title">What Pine X Systems can build</Text>
        <View style={styles.exampleGrid}>
          {automationExampleCards.map((item) => (
            <View key={item} style={styles.exampleCard}>
              <Text style={styles.exampleTitle}>{item}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Button title="Request a Quick Automation" icon="construct-outline" onPress={() => router.push("/settings/custom-automation-request" as never)} />
      <Button title="Book a Setup Call" icon="calendar-outline" variant="secondary" onPress={() => Linking.openURL(buildMailtoUrl())} />
    </Screen>
  );
}

function PricingCard({ title, price, copy }: { title: string; price: string; copy: string }) {
  return (
    <Card>
      <Text tone="label">{title}</Text>
      <Text tone="title">{price}</Text>
      <Text tone="muted">{copy}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  heroCard: {
    backgroundColor: colors.forest,
    borderColor: colors.forest
  },
  heroText: {
    color: colors.surface
  },
  heroSubtext: {
    color: "#EEE8DD"
  },
  priceGrid: {
    gap: spacing.sm
  },
  exampleGrid: {
    gap: spacing.sm
  },
  exampleCard: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  exampleTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  requestRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  grow: {
    flex: 1
  },
  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  }
});
