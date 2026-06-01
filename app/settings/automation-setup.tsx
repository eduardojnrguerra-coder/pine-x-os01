import { useState } from "react";
import { router } from "expo-router";
import { StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { AutomationTemplateId } from "@/src/types/automations";

const friendlyAutomations: Array<{
  id: AutomationTemplateId;
  title: string;
  when: string;
  should: string;
  defaults: string[];
  preview: string;
}> = [
  { id: "invoice_completed_jobs", title: "Completed Job to Invoice Reminder", when: "A job is marked done", should: "Remind me to create an invoice", defaults: ["Same day at 17:00", "Next morning"], preview: "If a job is done, Pocket OS will show: Send invoice for completed job." },
  { id: "follow_up_old_quotes", title: "Quote Follow-Up", when: "A quote has not been accepted", should: "Remind me to follow up", defaults: ["After 3 days", "After 7 days"], preview: "If a quote is still waiting after 3 days, Pocket OS will show: Follow up this quote." },
  { id: "chase_unpaid_invoices", title: "Unpaid Invoice Reminder", when: "An invoice is unpaid", should: "Remind me to send payment reminder", defaults: ["On due date and 3 days after", "Only on due date"], preview: "If an invoice is overdue, Pocket OS will show: Payment reminder needed." },
  { id: "update_customers", title: "Customer Update", when: "A job status changes", should: "Suggest a customer WhatsApp update", defaults: ["Immediately", "End of day"], preview: "If a job changes, Pocket OS will suggest a customer update message." },
  { id: "daily_business_summary", title: "Daily Business Summary", when: "Every morning", should: "Show today's jobs and money waiting", defaults: ["07:30", "08:00"], preview: "Every morning, Pocket OS will show today's jobs and money waiting." },
  { id: "customer_follow_up", title: "Customer Rebooking", when: "A customer has not booked again", should: "Remind me to follow up", defaults: ["After 60 days", "After 90 days"], preview: "If a customer has not booked again, Pocket OS will suggest a follow-up." }
];

export default function AutomationSetup() {
  const { state, updateAutomation, updateSetupTask } = useApp();
  const [timing, setTiming] = useState<Record<string, string>>({});

  function isEnabled(id: AutomationTemplateId) {
    return state.automations.find((automation) => automation.id === id)?.enabled ?? false;
  }

  function save() {
    updateSetupTask("automations", "complete");
    router.back();
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Setup Centre</Text>
      <Text tone="headline">Smart Automations</Text>
      <Text tone="muted">Choose what Pocket OS should remind you about.</Text>

      {friendlyAutomations.map((automation) => (
        <Card key={automation.id}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Text tone="title">{automation.title}</Text>
              <Text tone="muted">When: {automation.when}</Text>
              <Text tone="muted">Pocket OS should: {automation.should}</Text>
            </View>
            <Switch
              value={isEnabled(automation.id)}
              thumbColor={isEnabled(automation.id) ? colors.forest : colors.surface}
              trackColor={{ true: colors.soft, false: colors.border }}
              onValueChange={(enabled) => updateAutomation(automation.id, { enabled })}
            />
          </View>
          <View style={styles.chips}>
            {automation.defaults.map((item) => (
              <OptionChip key={item} label={item} selected={(timing[automation.id] ?? automation.defaults[0]) === item} onPress={() => setTiming((current) => ({ ...current, [automation.id]: item }))} />
            ))}
          </View>
          <View style={styles.preview}>
            <Text tone="muted">{automation.preview}</Text>
          </View>
        </Card>
      ))}

      <Card>
        <Text tone="title">Job Starting Soon</Text>
        <Text tone="muted">When: A job starts soon</Text>
        <Text tone="muted">Pocket OS should: Remind me before the job</Text>
        <View style={styles.chips}>
          {["30 minutes before", "1 hour before"].map((item) => (
            <OptionChip key={item} label={item} selected={(timing.job_starting_soon ?? "30 minutes before") === item} onPress={() => setTiming((current) => ({ ...current, job_starting_soon: item }))} />
          ))}
        </View>
        <Text tone="muted">Calendar reminders are prepared locally and can connect to notifications next.</Text>
      </Card>

      <Button title="Save automation setup" icon="checkmark-outline" variant="success" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  preview: {
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: colors.background
  }
});
