import { Alert, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

function csvEscape(value: unknown) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

function toCsv(rows: Array<Record<string, unknown>>, fields: string[]) {
  return [
    fields.join(","),
    ...rows.map((row) => fields.map((field) => csvEscape(row[field])).join(","))
  ].join("\n");
}

export default function DataBackupScreen() {
  const { state } = useApp();
  const userId = state.currentUser.id;
  const businessId = state.businessId;
  const scopedCustomers = state.customers.filter((item) => item.userId === userId && item.businessId === businessId);
  const scopedJobs = state.jobs.filter((item) => item.userId === userId && item.businessId === businessId);
  const scopedDocuments = (state.documents ?? []).filter((item) => item.userId === userId && item.businessId === businessId);
  const scopedQuotes = scopedDocuments.filter((item) => item.type === "Quote");
  const scopedInvoices = scopedDocuments.filter((item) => item.type !== "Quote");

  async function shareExport(title: string, message: string) {
    await Share.share({ title, message }).catch(() => Alert.alert(title, message.slice(0, 3000)));
  }

  function exportAllJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      userId,
      businessId,
      profile: state.profile,
      customers: scopedCustomers,
      jobs: scopedJobs,
      quotes: scopedQuotes,
      invoices: scopedInvoices,
      documents: scopedDocuments,
      publicBusinessProfile: state.publicBusinessProfile,
      subscription: {
        planId: state.subscription.planId,
        status: state.subscription.status,
        provider: state.subscription.provider
      }
    };
    shareExport("Pine X Pocket OS export", JSON.stringify(payload, null, 2));
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Data Safety</Text>
      <Text tone="headline">Data & Backup</Text>
      <Text tone="muted">Exports include only the current user and business data. No other business data is included.</Text>

      <Card>
        <Text tone="title">Export My Data</Text>
        <Info label="Customers" value={String(scopedCustomers.length)} />
        <Info label="Jobs" value={String(scopedJobs.length)} />
        <Info label="Quotes" value={String(scopedQuotes.length)} />
        <Info label="Invoices" value={String(scopedInvoices.length)} />
        <Button title="Export customers CSV" icon="people-outline" variant="secondary" onPress={() => shareExport("Customers CSV", toCsv(scopedCustomers as unknown as Array<Record<string, unknown>>, ["id", "name", "phone", "whatsapp", "email", "address", "notes", "createdAt", "updatedAt"]))} />
        <Button title="Export jobs CSV" icon="briefcase-outline" variant="secondary" onPress={() => shareExport("Jobs CSV", toCsv(scopedJobs as unknown as Array<Record<string, unknown>>, ["id", "customerName", "title", "status", "dueDate", "price", "createdAt", "updatedAt"]))} />
        <Button title="Export invoices CSV" icon="receipt-outline" variant="secondary" onPress={() => shareExport("Invoices CSV", toCsv(scopedInvoices as unknown as Array<Record<string, unknown>>, ["id", "number", "customerName", "status", "total", "dueDate", "createdAt", "updatedAt"]))} />
        <Button title="Export quotes CSV" icon="document-text-outline" variant="secondary" onPress={() => shareExport("Quotes CSV", toCsv(scopedQuotes as unknown as Array<Record<string, unknown>>, ["id", "number", "customerName", "status", "total", "dueDate", "createdAt", "updatedAt"]))} />
        <Button title="Export all data JSON" icon="archive-outline" onPress={exportAllJson} />
      </Card>

      <Card style={styles.placeholder}>
        <Text tone="title">Cloud backup readiness</Text>
        <Text tone="muted">Supabase sync can back up records after cloud auth and RLS are configured. Service role keys must never be inside the mobile app.</Text>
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
  },
  placeholder: {
    borderStyle: "dashed"
  }
});

