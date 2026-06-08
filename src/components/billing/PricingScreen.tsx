import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { PlanBadge } from "@/src/components/billing/PlanBadge";
import { UsageLimitCard } from "@/src/components/billing/UsageLimitCard";
import { billingPlans } from "@/src/lib/billing/plans";
import { mockSubscriptionProvider } from "@/src/lib/billing/mockSubscriptionProvider";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import type { BillingPlanId } from "@/src/types/billing";

export function PricingScreen() {
  const { state, saveUpgradeInterest } = useApp();

  async function requestUpgrade(planId: BillingPlanId) {
    trackSafeEvent("upgrade_started", { screen: "plan_billing", plan: planId }).catch(() => undefined);
    saveUpgradeInterest(planId, "plan_billing");
    const result = await mockSubscriptionProvider.purchasePlan(planId);
    Alert.alert("Upgrade interest saved", result.message);
  }

  async function restore() {
    const result = await mockSubscriptionProvider.restorePurchases();
    trackSafeEvent("subscription_restored", { screen: "plan_billing", status: result.ok ? "ok" : "failed" }).catch(() => undefined);
    Alert.alert("Restore purchases", result.message);
  }

  async function manage() {
    const result = await mockSubscriptionProvider.openManageSubscription();
    Alert.alert("Manage subscription", result.message);
  }

  return (
    <>
      <Text tone="label">Plan & Billing</Text>
      <Text tone="headline">Choose what Pocket OS unlocks</Text>
      <Text tone="muted">Subscriptions are mocked for now. This screen is structured for RevenueCat, App Store, Google Play, or backend billing later.</Text>

      <Card style={styles.currentCard}>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="label" style={styles.lightLabel}>Current plan</Text>
            <Text tone="headline" style={styles.lightText}>{state.currentPlan === "founding100" || state.currentPlan === "founding_100" ? "Founding 100" : state.currentPlan}</Text>
            {(state.subscription?.isFounding100 || state.subscription?.foundingMemberBadge) ? (
              <Text style={styles.lightText}>You’re on the Founding 100 offer. You get Pro features for R99/month while subscribed.</Text>
            ) : null}
          </View>
          <PlanBadge planId={state.currentPlan} status={state.subscription?.status} compact />
        </View>
      </Card>

      {(state.subscription?.status === "past_due" || state.subscription?.status === "failed_payment") ? (
        <Card style={styles.warningCard}>
          <Text tone="title">Billing needs attention</Text>
          <Text tone="muted">Your data is safe. Update billing to continue using paid features without interruption.</Text>
        </Card>
      ) : null}

      {(state.subscription?.status === "expired") ? (
        <Card style={styles.warningCard}>
          <Text tone="title">Paid access expired</Text>
          <Text tone="muted">Your data is safe. Upgrade again to continue using paid features.</Text>
        </Card>
      ) : null}

      <UsageLimitCard state={state} />

      <Card style={styles.revenueCard}>
        <Text tone="label" style={styles.lightLabel}>Custom revenue</Text>
        <Text tone="title" style={styles.lightText}>Pine X Systems can build beyond the app</Text>
        <Text style={styles.lightText}>Quick Automations from R2,500 once-off. Custom Integrations from R5,000 once-off. Full Pine X Systems builds from R10,000+.</Text>
        <Button title="Request Quick Automation" icon="construct-outline" variant="secondary" onPress={() => router.push("/settings/custom-automations" as never)} />
      </Card>

      <Card style={styles.foundingCard}>
        <Text tone="label" style={styles.lightLabel}>Founding 100</Text>
        <Text tone="title" style={styles.lightText}>Get Pro for R99/month while subscribed</Text>
        <Text style={styles.lightText}>A backend eligibility check will enforce the first 100 businesses later. No fake numbers are shown.</Text>
        <Button title="View Founding 100" icon="ribbon-outline" variant="secondary" onPress={() => router.push("/settings/founding-offer" as never)} />
      </Card>

      {billingPlans.map((plan) => (
        <Card key={plan.id} style={plan.id === "pro" ? styles.featured : undefined}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Text tone="title" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.name}</Text>
              <Text tone="headline" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.price}</Text>
              {plan.annualPrice ? <Text tone="muted" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.annualPrice} - Save 2 months with annual billing.</Text> : null}
            </View>
            <Badge label={state.currentPlan === plan.id || (state.currentPlan === "founding100" && plan.id === "founding_100") ? "Current" : plan.badge ?? "Plan"} tone={plan.id === "free" ? "neutral" : "success"} />
          </View>
          <Text tone="muted" style={plan.id === "pro" ? styles.lightText : undefined}>{plan.bestFor}</Text>
          {plan.unlocks.map((item) => <Text key={item} style={plan.id === "pro" ? styles.lightText : undefined}>- {item}</Text>)}
          <Button
            title={state.currentPlan === plan.id ? "Current plan" : plan.id === "founding_100" ? "Request Founding 100" : `Upgrade to ${plan.name}`}
            icon="arrow-forward-outline"
            variant={plan.id === "pro" ? "secondary" : "primary"}
            onPress={() => plan.id === "founding_100" ? router.push("/settings/founding-offer" as never) : requestUpgrade(plan.id)}
          />
        </Card>
      ))}

      <Card>
        <Text tone="title">Purchase tools</Text>
        <Button title="Restore purchases" icon="refresh-outline" variant="secondary" onPress={restore} />
        <Button title="Manage subscription" icon="card-outline" variant="secondary" onPress={manage} />
        <Text tone="muted">No private billing keys are stored in the mobile app. Receipt validation and provider webhooks must run on the backend later.</Text>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, justifyContent: "space-between" },
  grow: { flex: 1 },
  currentCard: { backgroundColor: colors.ink, borderColor: colors.ink },
  foundingCard: { backgroundColor: colors.forest, borderColor: colors.forest },
  revenueCard: { backgroundColor: colors.ink, borderColor: colors.ink },
  featured: { backgroundColor: colors.forest, borderColor: colors.forest },
  warningCard: { borderColor: colors.gold, backgroundColor: "#FFFCF0" },
  lightLabel: { color: "#D8C38A" },
  lightText: { color: colors.surface }
});

