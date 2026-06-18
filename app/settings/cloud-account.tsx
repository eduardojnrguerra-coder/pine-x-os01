import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Badge } from "@/src/components/Badge";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { isSupabaseConfigured, assertNoServiceRoleKey } from "@/src/lib/supabase/client";
import { testSupabaseConnection } from "@/src/lib/supabase/sync";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function CloudAccountScreen() {
  const { state, logoutCloudAccount, moveLocalDataToCloudAccount, resetDemoData, updateSyncState } = useApp();
  const hasLocalData = state.customers.length + state.jobs.length + (state.documents ?? []).length > 0;

  async function testConnection() {
    const result = await testSupabaseConnection();
    updateSyncState({ supabaseStatus: result.status, lastError: result.ok ? undefined : result.message });
    Alert.alert("Supabase", result.message);
  }

  async function logout() {
    await logoutCloudAccount();
    Alert.alert("Logged out", "Cloud account is logged out. Demo/local data remains separate on this phone.");
  }

  async function deleteDemo() {
    Alert.alert("Delete demo data?", "This clears local app data and returns to onboarding.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        await resetDemoData();
        router.replace("/onboarding");
      }}
    ]);
  }

  function moveData() {
    Alert.alert("Move phone data to cloud account?", "This will mark local customers, jobs, documents, and automation requests as pending sync for your logged-in business. Nothing is uploaded without this confirmation.", [
      { text: "Cancel", style: "cancel" },
      { text: "Move to my account", onPress: () => {
        moveLocalDataToCloudAccount();
        Alert.alert("Ready to sync", "Your phone data is now attached to your cloud account and marked for sync.");
      }}
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Account</Text>
      <Text tone="headline">Cloud Account & Sync</Text>
      <Text tone="muted">Demo data and real cloud account data are kept separate unless you choose to move local data.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">{state.auth.isLoggedIn ? state.auth.email || state.auth.userId : "Not logged in"}</Text>
            <Text tone="muted">Business: {state.auth.businessName || state.profile.businessName || "Not set"}</Text>
          </View>
          <Badge label={state.auth.mode === "cloud" ? "Cloud" : "Demo"} tone={state.auth.mode === "cloud" ? "success" : "neutral"} />
        </View>
        <Info label="Supabase configured" value={isSupabaseConfigured() ? "yes" : "no"} />
        <Info label="Service role exposed" value={assertNoServiceRoleKey() ? "no" : "check env"} />
        <Info label="Current plan" value={state.currentPlan} />
        <Info label="Sync status" value={state.sync.status} />
        <Info label="Last synced" value={state.sync.lastSyncAt ?? "Not synced yet"} />
        <Info label="Pending sync" value={String(state.sync.pendingCount)} />
        <Info label="Failed sync" value={String(state.sync.failedCount)} />
        <Info label="Supabase status" value={state.sync.supabaseStatus} />
        <Button title="Test Supabase Connection" icon="cloud-outline" variant="secondary" onPress={testConnection} />
      </Card>

      <Card>
        <Text tone="title">Account actions</Text>
        {state.auth.isLoggedIn ? (
          <Button title="Log out" icon="log-out-outline" variant="secondary" onPress={logout} />
        ) : (
          <>
            <Button title="Log in" icon="log-in-outline" onPress={() => router.push("/auth/login" as never)} />
            <Button title="Create account" icon="person-add-outline" variant="secondary" onPress={() => router.push("/auth/signup" as never)} />
          </>
        )}
      </Card>

      {hasLocalData ? (
        <Card style={styles.migrationCard}>
          <Text tone="title">We found data saved on this phone</Text>
          <Text tone="muted">You can move it to your cloud account, keep it on this phone, or delete demo data. Pocket OS will never auto-upload private data.</Text>
          <Button title="Move to my account" icon="cloud-upload-outline" disabled={!state.auth.isLoggedIn} onPress={moveData} />
          <Button title="Keep on this phone" icon="phone-portrait-outline" variant="secondary" onPress={() => Alert.alert("Kept local", "This data will stay on this phone and will not sync.")} />
          <Button title="Delete demo data" icon="trash-outline" variant="danger" onPress={deleteDemo} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  grow: { flex: 1 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  migrationCard: { borderStyle: "dashed" }
});
