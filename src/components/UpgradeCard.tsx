import { Linking, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { colors, spacing } from "@/src/theme";

export function UpgradeCard() {
  return (
    <Card style={styles.card}>
      <Text tone="label" style={styles.eyebrow}>Grow With Pine X Systems</Text>
      <Text tone="title" style={styles.title}>Need more than an app?</Text>
      <Text style={styles.copy}>
        Pine X Systems builds full custom business operating systems around the way your company works: dashboards,
        automations, CRM, WhatsApp workflows, job tracking, compliance workflows, and advanced reporting.
      </Text>
      <View style={styles.pills}>
        <Text style={styles.pill}>Custom dashboards</Text>
        <Text style={styles.pill}>WhatsApp systems</Text>
        <Text style={styles.pill}>Staff workflows</Text>
      </View>
      <View style={styles.actions}>
        <Button title="Learn More" icon="information-circle-outline" variant="secondary" onPress={() => router.push("/pine-x-systems")} />
        <Button title="Request Custom System" icon="construct-outline" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com?subject=Request%20a%20custom%20business%20system")} />
        <Button title="Book Demo" icon="calendar-outline" variant="secondary" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com?subject=Book%20a%20Pine%20X%20Systems%20demo")} />
        <Button title="Visit Website" icon="globe-outline" variant="secondary" onPress={() => Linking.openURL("https://pinexsystems.com")} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.forest,
    borderColor: colors.forest
  },
  eyebrow: {
    color: "#D8C38A"
  },
  title: {
    color: colors.surface
  },
  copy: {
    color: "#EAF3ED"
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  pill: {
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    color: colors.surface,
    fontSize: 12,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  actions: {
    gap: spacing.sm
  }
});
