import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function ConnectedApps() {
  const { state } = useApp();

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Connected Apps</Text>
      <Text tone="headline">Connected Apps</Text>
      <Text tone="muted">Pocket OS can save clients to your phone contacts and add jobs to your calendar.</Text>

      <AppCard
        title="Phone Contacts"
        copy="Bring in clients from your phone and save business contacts."
        status={statusLabel(state.contactsSync.status)}
        onPress={() => router.push("/settings/contacts-sync" as never)}
      />
      <AppCard
        title="Phone Calendar"
        copy="Add jobs to your phone calendar so you do not miss appointments."
        status={statusLabel(state.calendarSync.status)}
        onPress={() => router.push("/settings/calendar-sync" as never)}
      />
      <AppCard
        title="Email"
        copy="Email import is still a safe local demo for now."
        status="Later"
        onPress={() => router.push("/settings/email-demo" as never)}
      />
      <AppCard
        title="WhatsApp"
        copy="Manual message drafts are ready. Pocket OS never auto-sends messages."
        status="Manual"
        onPress={() => router.push("/message-drafts" as never)}
      />
    </Screen>
  );
}

function statusLabel(status: string) {
  if (status === "connected") return "Connected";
  if (status === "permission_denied") return "Permission denied";
  if (status === "needs_review") return "Needs review";
  if (status === "development_build_required") return "Dev build needed";
  return "Not connected";
}

function AppCard({ title, copy, status, onPress }: { title: string; copy: string; status: string; onPress: () => void }) {
  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.grow}>
          <Text tone="title">{title}</Text>
          <Text tone="muted">{copy}</Text>
        </View>
        <Badge label={status} tone={status === "Connected" ? "success" : status === "Not connected" ? "warning" : "neutral"} />
      </View>
      <Button title={status === "Connected" ? "Open" : "Connect"} icon="arrow-forward-outline" onPress={onPress} />
    </Card>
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
  }
});
