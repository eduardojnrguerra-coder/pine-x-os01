import { StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { getPlanLimit } from "@/src/lib/billing/usageLimits";
import { getUsage } from "@/src/lib/billing/usageTracker";
import { AppState } from "@/src/types";
import { spacing } from "@/src/theme";

function formatLimit(value: number, limit: number | "unlimited") {
  return limit === "unlimited" ? `${value}/unlimited` : `${value}/${limit}`;
}

export function UsageLimitCard({ state }: { state: AppState }) {
  const usage = getUsage(state);
  const activeJobs = state.jobs.filter((job) => !["Completed", "Invoiced", "Paid", "Cancelled", "Collected"].includes(job.status)).length;
  const rows = [
    { label: "Customers", value: Math.max(state.customers.length, usage.customersCreated), limit: getPlanLimit(state.currentPlan, "customers") },
    { label: "Active jobs", value: Math.max(activeJobs, usage.jobsCreated), limit: getPlanLimit(state.currentPlan, "jobs") },
    { label: "Quotes / invoices", value: usage.documentsCreated, limit: getPlanLimit(state.currentPlan, "documents") },
    { label: "AI messages", value: usage.aiMessagesUsed, limit: getPlanLimit(state.currentPlan, "aiMessages") },
    { label: "Exports/imports", value: usage.importsUsed, limit: getPlanLimit(state.currentPlan, "imports") }
  ];
  return (
    <Card>
      <Text tone="title">Usage this month</Text>
      <Text tone="muted">Your data is safe if you downgrade. Limits only restrict creating more items or using paid features.</Text>
      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text>{row.label}</Text>
          <Badge label={formatLimit(row.value, row.limit)} tone={row.limit !== "unlimited" && row.value >= row.limit ? "warning" : "neutral"} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  }
});

