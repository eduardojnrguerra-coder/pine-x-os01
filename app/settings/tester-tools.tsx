import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { billingPlans } from "@/src/lib/billing/plans";
import { getUsage } from "@/src/lib/billing/usageTracker";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { BillingPlanId } from "@/src/types/billing";

export default function TesterTools() {
  const { state, setCurrentPlan, resetMonthlyUsage, resetDemoData, updateSubscription, updateBetaUser } = useApp();
  const usage = getUsage(state);
  const debugInfo = JSON.stringify({
    plan: state.currentPlan,
    subscription: state.subscription,
    usage,
    businessType: state.profile.businessType,
    userId: state.currentUser.id,
    businessId: state.businessId
  }, null, 2);

  if (!__DEV__) {
    return (
      <Screen>
        <Text tone="headline">Tester Tools unavailable</Text>
        <Text tone="muted">Tester Tools are only shown in development or safe beta builds.</Text>
      </Screen>
    );
  }

  async function resetDemo() {
    await resetDemoData();
    Alert.alert("Demo reset", "Demo data was reset.");
    router.replace("/onboarding");
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Beta / Tester Tools</Text>
      <Text tone="headline">Tester Tools</Text>
      <Text tone="muted">Development only. No real payment is charged.</Text>

      <Card>
        <Text tone="title">Switch active plan</Text>
        <View style={styles.chips}>
          {billingPlans.map((plan) => (
            <OptionChip key={plan.id} label={plan.name} selected={state.currentPlan === plan.id} onPress={() => setCurrentPlan(plan.id as BillingPlanId)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text tone="title">Simulation</Text>
        <Button title={state.subscription?.foundingMemberBadge ? "Hide Founding Member badge" : "Show Founding Member badge"} icon="ribbon-outline" variant="secondary" onPress={() => updateSubscription({ foundingMember: !state.subscription?.foundingMember, foundingMemberBadge: !state.subscription?.foundingMemberBadge })} />
        <Button title={state.subscription?.simulatedLimitReached ? "Clear limit reached" : "Simulate limit reached"} icon="warning-outline" variant="secondary" onPress={() => updateSubscription({ simulatedLimitReached: !state.subscription?.simulatedLimitReached })} />
        <Button title={state.subscription?.simulatedFailedPayment ? "Clear failed payment" : "Simulate failed payment"} icon="card-outline" variant="secondary" onPress={() => updateSubscription({ simulatedFailedPayment: !state.subscription?.simulatedFailedPayment, status: state.subscription?.simulatedFailedPayment ? "mock" : "failed_payment" })} />
        <Button title={state.subscription?.simulatedExpiredSubscription ? "Clear expired subscription" : "Simulate expired subscription"} icon="time-outline" variant="secondary" onPress={() => updateSubscription({ simulatedExpiredSubscription: !state.subscription?.simulatedExpiredSubscription, status: state.subscription?.simulatedExpiredSubscription ? "mock" : "expired" })} />
      </Card>

      <Card>
        <Text tone="title">Closed beta access</Text>
        <Text tone="muted">Use this to test invited, active, completed, or removed beta users locally.</Text>
        <View style={styles.chips}>
          {(["invited", "active", "completed", "removed"] as const).map((status) => (
            <OptionChip key={status} label={status} selected={state.betaUser?.status === status} onPress={() => updateBetaUser({ status, inviteCode: "POCKET-BETA", lastActiveAt: new Date().toISOString() })} />
          ))}
        </View>
        <Button title="Open Beta Welcome" icon="flag-outline" variant="secondary" onPress={() => router.push("/beta-welcome" as never)} />
      </Card>

      <Card>
        <Text tone="title">Usage</Text>
        <Text tone="muted">AI messages this week: {usage.aiMessagesUsed}</Text>
        <Text tone="muted">Jobs: {usage.jobsCreated}</Text>
        <Text tone="muted">Customers: {usage.customersCreated}</Text>
        <Text tone="muted">Documents: {usage.documentsCreated}</Text>
        <Button title="Reset AI usage" icon="refresh-outline" variant="secondary" onPress={resetMonthlyUsage} />
      </Card>

      <Card>
        <Text tone="title">Debug info</Text>
        <Text tone="muted">{debugInfo}</Text>
        <Button title="Copy debug info" icon="copy-outline" variant="secondary" onPress={() => Alert.alert("Debug info", debugInfo)} />
        <Button title="Reset demo data" icon="trash-outline" variant="danger" onPress={resetDemo} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }
});
