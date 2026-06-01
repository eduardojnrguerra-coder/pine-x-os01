import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getSmartActionCards } from "@/src/lib/automations";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { formatMoney } from "@/src/utils/format";

function inLastSevenDays(date?: string) {
  if (!date) return false;
  const value = new Date(date).getTime();
  if (Number.isNaN(value)) return false;
  return value >= Date.now() - 7 * 86400000;
}

export default function BusinessPulse() {
  const { state } = useApp();
  const scan = getSmartActionCards(state, state.automations);
  const documents = state.documents ?? [];
  const jobsCompletedThisWeek = state.jobs.filter((job) => job.status === "Completed" && inLastSevenDays(job.completedAt ?? job.dueDate)).length;
  const invoicesSent = documents.filter((document) => document.type !== "Quote" && inLastSevenDays(document.issueDate)).length + state.invoices.filter((invoice) => inLastSevenDays(invoice.dueDate)).length;
  const recommended = scan.cards[0];

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Business Pulse</Text>
      <Text tone="headline">Small things that can cost you money.</Text>
      <Text tone="muted">A quick weekly check on jobs, invoices, quotes, and follow-ups.</Text>

      <Card>
        <Text tone="title">This week</Text>
        <PulseRow label="Jobs completed" value={String(jobsCompletedThisWeek)} />
        <PulseRow label="Invoices sent" value={String(invoicesSent)} />
        <PulseRow label="Unpaid amount" value={formatMoney(scan.unpaidTotal)} />
        <PulseRow label="Quotes waiting" value={String(scan.quotesWaiting)} />
        <PulseRow label="Completed jobs not invoiced" value={String(scan.completedJobsNotInvoiced)} />
        <PulseRow label="Clients to follow up" value={String(scan.clientsToFollowUp)} />
        <PulseRow label="Jobs with no update" value={String(scan.jobsWithNoUpdate)} />
        <PulseRow label="Scheduled jobs with no reminder" value={String(scan.scheduledJobsWithNoReminder)} />
      </Card>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">Recommended action</Text>
            <Text tone="muted">{recommended?.text ?? "Add your next job or import your client list so Pocket OS can help you follow up."}</Text>
          </View>
          <Badge label={formatMoney(scan.moneyWaiting)} tone={scan.moneyWaiting ? "warning" : "neutral"} />
        </View>
        <Button
          title={recommended?.buttonLabel ?? "Open Setup Centre"}
          icon={recommended?.icon ?? "list-outline"}
          onPress={() => {
            if (!recommended) {
              router.push("/settings/setup-centre" as never);
              return;
            }
            if (recommended.kind === "create_invoice") router.push("/documents/create" as never);
            else if (recommended.kind === "view_job" && recommended.targetId) router.push(`/jobs/${recommended.targetId}` as never);
            else if (recommended.kind === "quote_follow_up" || recommended.kind === "payment_reminder") router.push("/(tabs)/money" as never);
            else if (recommended.kind === "customer_follow_up") router.push("/(tabs)/customers" as never);
            else router.push("/(tabs)/assistant" as never);
          }}
        />
      </Card>
    </Screen>
  );
}

function PulseRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.pulseRow}>
      <Text>{label}</Text>
      <Badge label={value} tone={value === "0" || value === "R0" ? "neutral" : "warning"} />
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
  pulseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "#ECE8DE",
    paddingVertical: spacing.sm
  }
});
