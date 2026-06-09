import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { useMemo, useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { checkGatewayConnection } from "@/src/lib/ai/ollamaHealth";
import { aiConfig } from "@/src/lib/ai/providers";
import { getAIStatus } from "@/src/lib/ai/status";
import { getRecentAnalyticsEvents } from "@/src/lib/analytics/analytics";
import { featureFlags, getAppEnvironment, productionSafetyChecks } from "@/src/lib/featureFlags";
import { getSafeErrorCount } from "@/src/lib/errors/errorLogger";
import { checkAppScopedRecords } from "@/src/lib/data/scoping";
import { getEntitlementsForState } from "@/src/lib/billing/entitlements";
import { getUsage } from "@/src/lib/billing/usageTracker";
import { assertNoServiceRoleKey, isSupabaseConfigured } from "@/src/lib/supabase/client";
import { testSupabaseConnection } from "@/src/lib/supabase/sync";
import { processSyncQueue } from "@/src/lib/sync/syncQueue";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function AppHealthScreen() {
  const { state, saveStatus } = useApp();
  const [tapCount, setTapCount] = useState(0);
  const [qaUnlocked, setQaUnlocked] = useState(false);
  const [saveTest, setSaveTest] = useState("Not tested");
  const [aiTest, setAiTest] = useState("Not tested");
  const [errorCount, setErrorCount] = useState(0);
  const aiStatus = getAIStatus();
  const scopedIssues = checkAppScopedRecords(state);
  const entitlements = getEntitlementsForState(state);
  const usage = getUsage(state);
  const safetyWarnings = productionSafetyChecks({ provider: aiConfig.provider, ollamaBaseUrl: aiConfig.ollamaBaseUrl });

  const debugInfo = useMemo(() => JSON.stringify({
    appVersion: Constants.expoConfig?.version ?? "unknown",
    buildVersion: Constants.expoConfig?.ios?.buildNumber ?? Constants.expoConfig?.android?.versionCode ?? "local",
    environment: getAppEnvironment(),
    aiProviderMode: aiConfig.provider,
    aiStatus: aiStatus.modeLabel,
    billingPlan: state.currentPlan,
    billingStatus: state.subscription?.status ?? "unknown",
    billingProvider: state.subscription?.provider ?? "mock",
    authMode: state.auth.mode,
    loggedIn: state.auth.isLoggedIn,
    supabaseConfigured: isSupabaseConfigured(),
    serviceRoleExposed: !assertNoServiceRoleKey(),
    syncStatus: state.sync.status,
    pendingSyncCount: state.sync.pendingCount,
    failedSyncCount: state.sync.failedCount,
    entitlementCheck: entitlements.canUseAI ? "pro_access" : "basic_access",
    usageCounters: {
      customersCreated: usage.customersCreated,
      jobsCreated: usage.jobsCreated,
      documentsCreated: usage.documentsCreated,
      aiMessagesUsed: usage.aiMessagesUsed
    },
    saveStatus,
    businessIdPresent: Boolean(state.businessId),
    userIdPresent: Boolean(state.currentUser.id),
    scopedIssueCount: scopedIssues.length,
    featureFlags,
    safetyWarnings
  }, null, 2), [aiStatus.modeLabel, entitlements.canUseAI, saveStatus, safetyWarnings.join("|"), scopedIssues.length, state.auth.isLoggedIn, state.auth.mode, state.businessId, state.currentPlan, state.currentUser.id, state.subscription?.provider, state.subscription?.status, state.sync.failedCount, state.sync.pendingCount, state.sync.status, usage.aiMessagesUsed, usage.customersCreated, usage.documentsCreated, usage.jobsCreated]);

  async function onVersionTap() {
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 7) {
      setQaUnlocked(true);
      Alert.alert("QA mode unlocked", "QA Mode is now available on this screen.");
    }
  }

  async function testSave() {
    try {
      await AsyncStorage.setItem("pine-x-pocket-os-save-test", new Date().toISOString());
      setSaveTest("Save test passed");
    } catch {
      setSaveTest("Save test failed");
    }
  }

  async function testAi() {
    const result = await checkGatewayConnection().catch((error) => ({ error: String(error), gatewayReachable: false }));
    setAiTest("gatewayReachable" in result && result.gatewayReachable ? "AI gateway reachable" : "AI gateway unavailable");
  }

  async function testSupabase() {
    const result = await testSupabaseConnection();
    Alert.alert("Supabase", result.message);
  }

  async function syncNow() {
    const results = await processSyncQueue(state);
    const failed = results.filter((result) => !result.ok).length;
    Alert.alert("Sync queue", results.length ? `${results.length} item${results.length === 1 ? "" : "s"} checked. ${failed} failed.` : "No pending sync items.");
  }

  async function copyDebugInfo() {
    setErrorCount(await getSafeErrorCount());
    await getRecentAnalyticsEvents(5);
    Share.share({ message: debugInfo }).catch(() => Alert.alert("Debug info", debugInfo));
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Launch Readiness</Text>
      <Text tone="headline">App Health</Text>
      <Text tone="muted">Safe diagnostics only. No customer names, phone numbers, addresses, invoice line items, AI prompts, or imported file contents.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title" onPress={onVersionTap}>Version {Constants.expoConfig?.version ?? "unknown"}</Text>
            <Text tone="muted">Tap version 7 times to unlock QA Mode.</Text>
          </View>
          <Badge label={saveStatus === "error" ? "Check" : "OK"} tone={saveStatus === "error" ? "warning" : "success"} />
        </View>
        <Info label="Build version" value={String(Constants.expoConfig?.ios?.buildNumber ?? Constants.expoConfig?.android?.versionCode ?? "local")} />
        <Info label="Environment" value={getAppEnvironment()} />
        <Info label="AI provider mode" value={aiConfig.provider} />
        <Info label="AI connection status" value={aiStatus.modeLabel} />
        <Info label="AI gateway status" value={aiStatus.gatewayReachable ? "Gateway reachable" : "Not connected / not tested"} />
        <Info label="Last AI test" value={aiStatus.lastRequestTimeMs ? `${aiStatus.lastRequestTimeMs}ms` : "Not tested"} />
        <Info label="Last AI error" value={aiStatus.lastError ?? "none"} />
        <Info label="Logged in user" value={state.auth.isLoggedIn ? state.auth.email || state.auth.userId || "Logged in" : "Demo mode"} />
        <Info label="Current business" value={state.auth.businessName || state.profile.businessName || state.businessId || "Not set"} />
        <Info label="Supabase configured" value={isSupabaseConfigured() ? "yes" : "no"} />
        <Info label="Supabase connection status" value={state.sync.supabaseStatus} />
        <Info label="Pending sync count" value={String(state.sync.pendingCount)} />
        <Info label="Failed sync count" value={String(state.sync.failedCount)} />
        <Info label="Last sync time" value={state.sync.lastSyncAt ?? "Not synced yet"} />
        <Info label="Service role key exposed" value={assertNoServiceRoleKey() ? "no" : "check env"} />
        <Info label="Plan" value={String(state.currentPlan)} />
        <Info label="Subscription status" value={String(state.subscription?.status ?? "unknown")} />
        <Info label="Billing provider" value={String(state.subscription?.provider ?? "mock")} />
        <Info label="Entitlement check" value={entitlements.canUseAI ? "Pro access active" : "Free/basic access"} />
        <Info label="Usage counters" value={`${usage.customersCreated} customers, ${usage.jobsCreated} jobs, ${usage.documentsCreated} docs`} />
        <Info label="Last billing refresh" value={state.subscription?.updatedAt ?? "Not checked"} />
        <Info label="Last sync status" value={state.sync.status} />
        <Info label="Local storage status" value={saveTest} />
        <Info label="Database status" value="Backend placeholder" />
        <Info label="Error count" value={String(errorCount)} />
        <Info label="Last successful save" value={saveStatus === "saved" ? "Saved on this phone" : saveStatus} />
        <Info label="Last backup/export" value="Coming soon" />
      </Card>

      {safetyWarnings.length ? (
        <Card style={styles.warningCard}>
          <Text tone="title">Safety warnings</Text>
          {safetyWarnings.map((warning) => <Text key={warning}>{warning}</Text>)}
          {aiConfig.provider === "direct-ollama-dev" ? <Text>Direct Ollama mode is for development only and must not be used in production.</Text> : null}
        </Card>
      ) : null}

      <Card>
        <Text tone="title">Actions</Text>
        <Button title="Test AI" icon="pulse-outline" onPress={testAi} />
        <Text tone="muted">{aiTest}</Text>
        <Button title="Test Supabase" icon="cloud-outline" variant="secondary" onPress={testSupabase} />
        <Button title="Sync Now" icon="sync-outline" variant="secondary" onPress={syncNow} />
        <Button title="Test Save" icon="save-outline" variant="secondary" onPress={testSave} />
        <Button title="Copy Debug Info" icon="copy-outline" variant="secondary" onPress={copyDebugInfo} />
        <Button title="Report Problem" icon="flag-outline" variant="secondary" onPress={() => router.push("/settings/report-problem?screen=app_health" as never)} />
        <Button title="Send Beta Feedback" icon="send-outline" variant="secondary" onPress={() => router.push("/settings/beta-feedback?screen=app_health" as never)} />
        {qaUnlocked ? <Button title="Open QA Mode" icon="flask-outline" variant="secondary" onPress={() => router.push("/settings/qa-mode" as never)} /> : null}
      </Card>

      <Card>
        <Text tone="title">Feature flags</Text>
        {Object.entries(featureFlags).map(([key, value]) => <Info key={key} label={key} value={value ? "on" : "off"} />)}
      </Card>

      <Card>
        <Text tone="title">Data safety check</Text>
        <Text tone="muted">{scopedIssues.length ? `${scopedIssues.length} records need scoping metadata.` : "No scoped record issues found."}</Text>
      </Card>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontWeight: "900",
    textAlign: "right"
  },
  warningCard: {
    borderColor: colors.gold,
    backgroundColor: "#FFFCF0"
  }
});
