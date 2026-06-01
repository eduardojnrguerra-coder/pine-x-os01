import { router } from "expo-router";
import { Alert, Linking, StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { requestNotificationAccess } from "@/src/services/notifications";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function Settings() {
  const { state, updateNotifications, resetOnboarding, resetDemoData } = useApp();

  async function resetDemo() {
    await resetDemoData();
    await trackEvent("reset_demo_data", { screen: "settings" });
    Alert.alert("Demo data reset", "Onboarding will be shown again so you can test setup from the beginning.");
    router.replace("/onboarding");
  }

  async function changeNotificationSetting(key: string, enabled: boolean) {
    if (key === "enabled" && enabled) {
      const result = await requestNotificationAccess({ includePushToken: false, timeoutMs: 5000 });
      if (!result.granted) {
        Alert.alert("Notifications not enabled", "Your phone did not allow notifications. You can try again later.");
        updateNotifications({ enabled: false });
        return;
      }
    }
    updateNotifications({ [key]: enabled });
  }

  return (
    <Screen>
      <Text tone="label">Settings</Text>
      <Text tone="headline">Settings</Text>

      <Card>
        <Text tone="label">Business Profile</Text>
        <Text tone="title">{state.profile.businessName || "Business name not set"}</Text>
        <Text>{state.profile.ownerName || "Owner name not set"}</Text>
        <Text tone="muted">{state.profile.email || "Email not set"} - {state.profile.serviceArea || "Service area not set"}</Text>
        <Button
          title="Edit Profile"
          icon="create-outline"
          variant="secondary"
          onPress={() => {
            resetOnboarding();
            router.replace("/onboarding");
          }}
        />
      </Card>

      <Card>
        <Text tone="label">Setup Centre</Text>
        <Text tone="title">Set this up once</Text>
        <Text tone="muted">Business details, imports, calendar, automations, and assistant style in one place.</Text>
        <Button title="Open Setup Centre" icon="map-outline" testID="settings.setupCentreButton" onPress={() => router.push("/settings/setup-centre" as never)} />
      </Card>

      <Card>
        <Text tone="label">Remember Book</Text>
        <Text tone="title">Save it once. Find it later.</Text>
        <Text tone="muted">Suppliers, parts, prices, warranties, and useful job notes.</Text>
        <Button title="Open Remember Book" icon="bookmark-outline" onPress={() => router.push("/remember" as never)} />
      </Card>

      <Card>
        <Text tone="label">Notifications</Text>
        <Text tone="title">Reminders</Text>
        <Text tone="muted">Small nudges for jobs, quotes, unpaid invoices, and follow-ups.</Text>
        <View style={styles.notificationGrid}>
          <Text tone="muted">Example: You have R4,250 in unpaid invoices.</Text>
          <Text tone="muted">Example: You have 3 quotes waiting for follow-up.</Text>
          <Text tone="muted">Example: Invoice #104 is overdue.</Text>
          <Text tone="muted">Example: This customer has not been contacted in 30 days.</Text>
        </View>
        {Object.entries(state.notifications)
          .filter(([key]) => key !== "pushToken")
          .map(([key, value]) => (
            <View key={key} style={styles.toggle}>
              <Text>{labelFor(key)}</Text>
              <Switch
                value={Boolean(value)}
                thumbColor={Boolean(value) ? colors.forest : colors.surface}
                trackColor={{ true: colors.soft, false: colors.border }}
                onValueChange={(enabled) => changeNotificationSetting(key, enabled)}
              />
            </View>
          ))}
        <Text tone="muted">Notifications can be changed later. Nothing breaks if they are off.</Text>
      </Card>

      <Card>
        <Text tone="label">Smart Automations</Text>
        <Text tone="title">Pocket OS can watch the admin</Text>
        <Text tone="muted">Choose the reminders and suggestions you want to see on Home.</Text>
        <Button title="Smart Automations" icon="sparkles-outline" onPress={() => router.push("/settings/automations" as never)} />
      </Card>

      <Card>
        <Text tone="label">Connected Apps</Text>
        <Text tone="title">Email import demo</Text>
        <Text tone="muted">Try mock email import without connecting Gmail, Outlook, or WhatsApp.</Text>
        <Button title="Connected Apps" icon="apps-outline" variant="secondary" onPress={() => router.push("/settings/connected-apps" as never)} />
        <Button title="Import Data" icon="cloud-upload-outline" variant="secondary" onPress={() => router.push("/settings/import-data" as never)} />
      </Card>

      <Card>
        <Text tone="label">AI Style</Text>
        <Text tone="title">Assistant Personality</Text>
        <Text tone="muted">Choose how Pine X Assistant writes customer messages.</Text>
        <Button title="AI Style" icon="sparkles-outline" variant="secondary" onPress={() => router.push("/settings/ai-style" as never)} />
        <Button title="Message Drafts" icon="logo-whatsapp" variant="secondary" onPress={() => router.push("/message-drafts" as never)} />
        <Button title="AI Status" icon="pulse-outline" variant="secondary" onPress={() => router.push("/settings/ai-status" as never)} />
      </Card>

      {__DEV__ ? (
        <Card style={styles.readinessCard}>
          <Text tone="label">Development</Text>
          <Text tone="title">QA / Testing</Text>
          <Text tone="muted">Seed test cases, inspect local analytics, and check flow timers.</Text>
          <Button title="QA / Testing" icon="flask-outline" testID="settings.qaTestingButton" variant="secondary" onPress={() => router.push("/settings/qa-testing" as never)} />
        </Card>
      ) : null}

      <Card>
        <Text tone="label">Invoice & VAT</Text>
        <Text tone="title">Document setup</Text>
        <Text tone="muted">VAT, banking details, and invoice numbers can be added when you start sending documents.</Text>
      </Card>

      <Card style={styles.readinessCard}>
        <Text tone="label">Support</Text>
        <Text tone="title">App store readiness</Text>
        <Text tone="muted">Before launch: add production app icons, privacy policy URL, support URL, RevenueCat products, real PDF export, and production push notification credentials.</Text>
      </Card>

      <Card>
        <Text tone="label">Subscription</Text>
        <Text tone="title">Plan</Text>
        <Text tone="muted">Free forever for a small list. Upgrade when you need unlimited admin, smart reminders, AI, or PDF sharing.</Text>
        {state.subscription?.foundingMemberBadge ? <Text tone="muted">Founding Member badge active.</Text> : null}
        <Button title="View plans" icon="pricetag-outline" onPress={() => router.push("/settings/subscription" as never)} />
        <Button title="Join the Founding 100" icon="ribbon-outline" variant="secondary" onPress={() => router.push("/settings/founding-offer" as never)} />
        <Button title="Request setup help" icon="mail-outline" variant="secondary" onPress={() => router.push("/settings/setup-help" as never)} />
      </Card>

      <Card>
        <Text tone="label">Beta</Text>
        <Text tone="title">Help shape Pocket OS</Text>
        <Text tone="muted">Invite 3 businesses and get 1 month free. Referral tracking is a placeholder for now.</Text>
        <Button title="Send Beta Feedback" icon="send-outline" variant="secondary" onPress={() => router.push("/settings/beta-feedback" as never)} />
        {__DEV__ ? <Button title="Beta / Tester Tools" icon="flask-outline" variant="secondary" onPress={() => router.push("/settings/tester-tools" as never)} /> : null}
      </Card>

      <Card>
        <Text tone="label">Support</Text>
        <Text tone="title">Pine X Systems</Text>
        <Text tone="muted">Need more than an app? Pine X Systems builds full custom operating systems for growing businesses.</Text>
        <Button title="Grow With Pine X Systems" icon="trending-up-outline" onPress={() => router.push("/pine-x-systems")} />
        <Button title="Contact Pine X Systems" icon="mail-outline" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com")} />
        <Button title="Visit Pine X Systems website" icon="globe-outline" variant="secondary" onPress={() => Linking.openURL("https://pinexsystems.com")} />
        <Button title="Request a full custom system" icon="construct-outline" variant="secondary" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com?subject=Custom%20business%20operating%20system")} />
      </Card>

      <Card style={styles.devCard}>
        <Text tone="label">Developer</Text>
        <Text tone="title">Reset Demo Data</Text>
        <Text tone="muted">Testing only. This clears local app data and shows onboarding again.</Text>
        <Button title="Reset demo data" icon="refresh-outline" testID="settings.resetDemoDataButton" variant="danger" onPress={resetDemo} />
      </Card>
    </Screen>
  );
}

function labelFor(key: string) {
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  notificationGrid: {
    gap: spacing.xs,
    paddingVertical: spacing.sm
  },
  readinessCard: {
    borderStyle: "dashed"
  },
  devCard: {
    borderStyle: "dashed"
  }
});
