import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { integrationCatalog, integrationCategories, integrationStatusLabel, planAllowsIntegration } from "@/src/lib/integrations/integrationCatalog";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function IntegrationsScreen() {
  const { state } = useApp();

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <View style={styles.header}>
        <View style={styles.grow}>
          <Text tone="label">Settings</Text>
          <Text tone="headline">Integrations</Text>
          <Text tone="muted">Connect Pocket OS to the tools your business already uses.</Text>
        </View>
        <HelpIcon articleId="integration_status" />
      </View>

      {integrationCategories.map((category) => {
        const items = integrationCatalog.filter((item) => item.category === category);
        return (
          <Card key={category}>
            <Text tone="title">{category}</Text>
            {items.map((item) => {
              const connection = state.integrationConnections.find((current) => current.provider === item.provider);
              const status = connection?.status ?? item.status;
              const allowed = planAllowsIntegration(state.currentPlan, item);
              return (
                <Pressable
                  key={item.provider}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${item.name} integration`}
                  style={styles.integrationRow}
                  onPress={() => router.push(`/settings/integration-detail?provider=${item.provider}` as never)}
                >
                  <View style={styles.grow}>
                    <Text>{item.name}</Text>
                    <Text tone="muted">{item.shortDescription}</Text>
                  </View>
                  <Badge label={allowed ? integrationStatusLabel(status) : "upgrade"} tone={status === "connected" || status === "available" ? "success" : status === "pro_only" || !allowed ? "warning" : "neutral"} />
                </Pressable>
              );
            })}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  integrationRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.md
  }
});
