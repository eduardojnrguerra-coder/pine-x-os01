import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { billingPlans } from "@/src/lib/billing/plans";
import { getPlanLimit } from "@/src/lib/billing/usageLimits";
import { getUsage } from "@/src/lib/billing/usageTracker";
import { mockBillingProvider } from "@/src/lib/billing/mockBillingProvider";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { BillingPlanId } from "@/src/types/billing";

export default function SubscriptionScreen() {
  const { state, saveUpgradeInterest } = useApp();
  const usage = getUsage(state);

  async function requestUpgrade(planId: BillingPlanId) {
    const result = await mockBillingProvider.purchasePlan(planId);
    saveUpgradeInterest(planId, "subscription_screen");
    Alert.alert("Upgrade interest saved", result.message);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Subscription</Text>
      <Text tone="headline">Plans for first testers</Text>
      <Text tone="muted">Payments are not live in this beta. Upgrade buttons save interest only.</Text>

      <Card style={styles.currentCard}>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="label" style={styles.lightLabel}>Current plan</Text>
            <Text tone="headline" style={styles.lightText}>{billingPlans.find((plan) => plan.id === state.currentPlan)?.name ?? "Free"}</Text>
            {state.subscription?.foundingMemberBadge ? <Badge label="Founding Member" tone="success" /> : null}
          </View>
          <Badge label={state.subscription?.status ?? "mock"} tone="neutral" />
        </View>
      </Card>

      <Card>
        <Text tone="title">Usage this month</Text>
        <Usage label="Jobs" value={usage.jobsCreated} limit={getPlanLimit(state.currentPlan, "jobs")} />
        <Usage label="Customers" value={usage.customersCreated} limit={getPlanLimit(state.currentPlan, "customers")} />
        <Usage label="Quotes / invoices" value={usage.documentsCreated} limit={getPlanLimit(state.currentPlan, "documents")} />
        <Usage label="AI messages" value={usage.aiMessagesUsed} limit={getPlanLimit(state.currentPlan, "aiMessages")} extra={usage.extraAiMessages} />
        <Usage label="Imports" value={usage.importsUsed} limit={getPlanLimit(state.currentPlan, "imports")} />
      </Card>

      <Card style={styles.foundingCard}>
        <Text tone="label" style={styles.lightLabel}>Founding 100</Text>
        <Text tone="title" style={styles.lightText}>Pro for R99/month while subscribed</Text>
        <Text style={styles.lightText}>Early access, priority feedback, setup/import help, and a Founding Member badge.</Text>
        <Button title="Request Founding Access" icon="sparkles-outline" variant="secondary" onPress={() => router.push("/settings/founding-offer" as never)} />
      </Card>

      {billingPlans.map((plan) => (
        <Card key={plan.id} style={plan.id === "pro" ? styles.featured : undefined}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Text tone="title" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.name}</Text>
              <Text tone="headline" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.price}</Text>
            </View>
            <Badge label={state.currentPlan === plan.id ? "Current" : plan.badge ?? "Plan"} tone={plan.id === "pro" ? "success" : "neutral"} />
          </View>
          {plan.unlocks.map((item) => <Text key={item} style={plan.id === "pro" ? styles.lightText : undefined}>- {item}</Text>)}
          <Button title={state.currentPlan === plan.id ? "Current plan" : plan.id === "founding100" ? "Request Founding Access" : `Request ${plan.name}`} icon="arrow-forward-outline" variant={plan.id === "pro" ? "secondary" : "primary"} onPress={() => plan.id === "founding100" ? router.push("/settings/founding-offer" as never) : requestUpgrade(plan.id)} />
        </Card>
      ))}

      <Card>
        <Text tone="title">Extra AI pack</Text>
        <Text tone="muted">R49 for 500 extra AI messages. Placeholder only for now.</Text>
        <Button title="Register AI pack interest" icon="chatbubble-ellipses-outline" variant="secondary" onPress={() => requestUpgrade("pro")} />
      </Card>

      <Card>
        <Text tone="title">Purchase placeholders</Text>
        <Button title="Restore purchases" icon="refresh-outline" variant="secondary" onPress={async () => Alert.alert("Restore purchases", (await mockBillingProvider.restorePurchases()).message)} />
        <Button title="Manage subscription" icon="card-outline" variant="secondary" onPress={async () => Alert.alert("Manage subscription", (await mockBillingProvider.cancelSubscriptionPlaceholder()).message)} />
      </Card>
    </Screen>
  );
}

function Usage({ label, value, limit, extra = 0 }: { label: string; value: number; limit: number | "unlimited"; extra?: number }) {
  return (
    <View style={styles.usageRow}>
      <Text>{label}</Text>
      <Badge label={limit === "unlimited" ? `${value}/unlimited` : `${value}/${limit + extra}`} tone={limit !== "unlimited" && value >= limit + extra ? "warning" : "neutral"} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, justifyContent: "space-between" },
  grow: { flex: 1 },
  currentCard: { backgroundColor: colors.ink, borderColor: colors.ink },
  foundingCard: { backgroundColor: colors.forest, borderColor: colors.forest },
  featured: { backgroundColor: colors.forest, borderColor: colors.forest },
  lightLabel: { color: "#D8C38A" },
  lightText: { color: colors.surface },
  usageRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm, paddingVertical: spacing.xs }
});
