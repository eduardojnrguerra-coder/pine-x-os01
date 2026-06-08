import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getSmartActionCards } from "@/src/lib/automations";
import { getAIStatus } from "@/src/lib/ai/status";
import { getRecentAnalyticsEvents } from "@/src/lib/analytics/analytics";
import { checkAppScopedRecords } from "@/src/lib/data/scoping";
import { getSafeErrorLog } from "@/src/lib/errors/errorLogger";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function QAModeScreen() {
  const { state, resetDemoData, seedAIDemoData } = useApp();
  const scopedIssues = checkAppScopedRecords(state);
  const money = getSmartActionCards(state, state.automations);

  if (!__DEV__) {
    return (
      <Screen>
        <Text tone="headline">QA Mode hidden</Text>
        <Text tone="muted">QA Mode is hidden outside development unless explicitly enabled.</Text>
      </Screen>
    );
  }

  async function copyDebugInfo() {
    const events = await getRecentAnalyticsEvents(10);
    const errors = await getSafeErrorLog(10);
    const payload = JSON.stringify({
      scopedIssueCount: scopedIssues.length,
      moneyWaiting: money.moneyWaiting,
      aiProvider: getAIStatus().provider,
      eventNames: events.map((event) => event.name),
      errorCount: errors.length
    }, null, 2);
    Share.share({ message: payload }).catch(() => Alert.alert("Debug info", payload));
  }

  async function resetDemo() {
    await resetDemoData();
    Alert.alert("Reset complete", "Demo data reset.");
    router.replace("/onboarding");
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Hidden QA</Text>
      <Text tone="headline">QA Mode</Text>

      <Card>
        <Text tone="title">Local checks</Text>
        <Info label="Missing userId/businessId checks" value={String(scopedIssues.length)} />
        <Info label="Money Waiting" value={String(money.moneyWaiting)} />
        <Info label="Help Tips" value="Available" />
        <Info label="Custom Automation request" value="Available" />
      </Card>

      <Card>
        <Text tone="title">Actions</Text>
        <Button title="Reset demo data" icon="refresh-outline" variant="danger" onPress={resetDemo} />
        <Button title="Seed AI demo data" icon="sparkles-outline" variant="secondary" onPress={() => {
          seedAIDemoData();
          Alert.alert("Seeded", "AI demo data added.");
        }} />
        <Button title="Run local checks" icon="checkmark-circle-outline" variant="secondary" onPress={() => Alert.alert("Local checks", scopedIssues.length ? `${scopedIssues.length} scoped record issues found.` : "No scoped record issues found.")} />
        <Button title="Cause test error" icon="bug-outline" variant="secondary" onPress={() => router.push("/settings/test-error" as never)} />
        <Button title="Test AI" icon="pulse-outline" variant="secondary" onPress={() => router.push("/settings/ai-status" as never)} />
        <Button title="Test Money Waiting" icon="cash-outline" variant="secondary" onPress={() => router.push("/(tabs)/money" as never)} />
        <Button title="Test Help Tips" icon="help-circle-outline" variant="secondary" onPress={() => router.push("/settings/help-guides" as never)} />
        <Button title="Test Custom Automation request" icon="construct-outline" variant="secondary" onPress={() => router.push("/settings/custom-automation-request" as never)} />
        <Button title="Copy debug info" icon="copy-outline" variant="secondary" onPress={copyDebugInfo} />
      </Card>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text>{label}</Text>
      <Text>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  }
});
