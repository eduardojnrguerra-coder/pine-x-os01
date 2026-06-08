import { router } from "expo-router";
import { StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function SmartAutomations() {
  const { state, updateAutomation } = useApp();

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>
      <Text tone="label">Smart Automations</Text>
      <Text tone="headline">Smart Automations</Text>
      <Text tone="muted">Pocket OS can remind you when work needs attention.</Text>

      <PineXAutomationPrompt
        title="Request a Quick Automation"
        copy="When the built-in reminders are not enough, Pine X Systems can build custom updates, workflows, and integrations for your business."
        locationInApp="Automations"
        prefill="Need a quick automation beyond the built-in smart automations."
        compact
      />

      {state.automations.map((automation) => (
        <Card key={automation.id}>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Text tone="title">{automation.title}</Text>
              <Text tone="muted">{automation.description}</Text>
            </View>
            <Switch
              value={automation.enabled}
              thumbColor={automation.enabled ? colors.forest : colors.surface}
              trackColor={{ true: colors.soft, false: colors.border }}
              onValueChange={(enabled) => updateAutomation(automation.id, { enabled })}
            />
          </View>
          <View style={styles.settingsRow}>
            {automation.settings.showOnHome ? <Pill label="Show on Home" /> : null}
            {automation.settings.createReminder ? <Pill label="Remind me" /> : null}
            {automation.settings.suggestMessage ? <Pill label="Suggest message" /> : null}
            {automation.settings.days ? <Pill label={`${automation.settings.days} days`} /> : null}
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  settingsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  pill: {
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.soft
  },
  pillText: {
    color: colors.forest,
    fontSize: 13,
    fontWeight: "800"
  }
});
