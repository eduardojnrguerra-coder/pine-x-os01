import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { integrationCatalog, integrationStatusLabel, planAllowsIntegration, webhookEventTypes } from "@/src/lib/integrations/integrationCatalog";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function IntegrationDetailScreen() {
  const { provider } = useLocalSearchParams<{ provider?: string }>();
  const { state } = useApp();
  const item = integrationCatalog.find((current) => current.provider === provider) ?? integrationCatalog[0];
  const connection = state.integrationConnections.find((current) => current.provider === item.provider);
  const status = connection?.status ?? item.status;
  const allowed = planAllowsIntegration(state.currentPlan, item);

  function requestIntegration() {
    router.push(`/settings/custom-automation-request?locationInApp=${encodeURIComponent("Integrations")}&prefill=${encodeURIComponent(`Request ${item.name} integration. I want it to connect with Pocket OS for my business.`)}` as never);
  }

  function shareTemplate(kind: string) {
    const business = state.profile.businessName || "my business";
    const message = kind === "quote"
      ? `Hi, here's your quote from ${business}.\n\nCreated with Pine X Pocket OS`
      : kind === "invoice"
        ? `Hi, here's your invoice from ${business}.\n\nCreated with Pine X Pocket OS`
        : kind === "payment"
          ? `Hi, friendly reminder that payment is still outstanding. Please let me know once payment has been made.`
          : kind === "review"
            ? `Hi, thank you for choosing ${business}. If you were happy with the work, would you mind leaving us a quick review?`
            : kind === "business_card"
              ? `Here is my business card link from ${business}.`
              : `Hi, quick update from ${business}: your job has been updated.`;
    Share.share({ message }).catch(() => undefined);
  }

  function openMaps() {
    const job = state.jobs.find((current) => current.customerId);
    const customer = state.customers.find((current) => current.id === job?.customerId);
    const address = customer?.address || job?.description || state.profile.serviceArea;
    if (!address) {
      Alert.alert("No address yet", "Add a customer or job address first, then open directions.");
      return;
    }
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <View style={styles.header}>
        <View style={styles.grow}>
          <Text tone="label">{item.category}</Text>
          <Text tone="headline">{item.name}</Text>
          <Text tone="muted">{item.shortDescription}</Text>
        </View>
        {item.helpArticleId ? <HelpIcon articleId={item.helpArticleId} /> : <HelpIcon articleId="integration_status" />}
      </View>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">Status</Text>
            <Text tone="muted">{item.setupCopy}</Text>
          </View>
          <Badge label={allowed ? integrationStatusLabel(status) : "upgrade"} tone={status === "available" || status === "connected" ? "success" : "warning"} />
        </View>
        <Info label="Plan" value={item.plan === "custom" ? "Custom Pine X Systems" : item.plan} />
        <Info label="Provider" value={item.provider} />
        <Text tone="muted">No provider API keys, OAuth tokens, payment secrets, or webhook secrets are stored in the mobile app.</Text>
      </Card>

      {item.provider === "whatsapp" ? (
        <Card>
          <Text tone="title">WhatsApp share templates</Text>
          <Button title="Quote message" icon="document-text-outline" variant="secondary" onPress={() => shareTemplate("quote")} />
          <Button title="Invoice message" icon="receipt-outline" variant="secondary" onPress={() => shareTemplate("invoice")} />
          <Button title="Payment reminder" icon="notifications-outline" variant="secondary" onPress={() => shareTemplate("payment")} />
          <Button title="Job update" icon="briefcase-outline" variant="secondary" onPress={() => shareTemplate("job")} />
          <Button title="Review request" icon="star-outline" variant="secondary" onPress={() => shareTemplate("review")} />
          <Button title="Business card share" icon="id-card-outline" variant="secondary" onPress={() => shareTemplate("business_card")} />
        </Card>
      ) : null}

      {item.provider === "google_maps" ? (
        <Card>
          <Text tone="title">Google Maps</Text>
          <Text tone="muted">Uses a normal Google Maps link from a job or customer address.</Text>
          <Button title="Open job address in Google Maps" icon="map-outline" onPress={openMaps} />
          <Button title="Get directions" icon="navigate-outline" variant="secondary" onPress={openMaps} />
        </Card>
      ) : null}

      {item.provider === "google_review_link" ? (
        <Card>
          <Text tone="title">Google review link setup</Text>
          <Text tone="muted">Paste your review link into your Public Business Profile. Pocket OS uses it in review request messages.</Text>
          <Button title="Set Google review link" icon="star-outline" onPress={() => router.push("/settings/public-business-profile" as never)} />
        </Card>
      ) : null}

      {item.provider === "manual_eft" || item.provider === "payment_links" ? (
        <Card>
          <Text tone="title">Payment setup</Text>
          <Text tone="muted">Manual EFT uses your banking/payment instructions on invoices. Payment links can be added when a provider is connected later.</Text>
          <Button title="Edit payment instructions" icon="card-outline" onPress={() => router.push("/settings/business-details" as never)} />
        </Card>
      ) : null}

      {item.category === "Data" || item.provider === "accountant_export" ? (
        <Card>
          <Text tone="title">Data actions</Text>
          <Button title="Import CSV" icon="cloud-upload-outline" variant="secondary" onPress={() => router.push("/settings/import-data" as never)} />
          <Button title="Export my data" icon="archive-outline" variant="secondary" onPress={() => router.push("/settings/data-backup" as never)} />
          <Button title="Accountant export pack" icon="briefcase-outline" variant="secondary" onPress={() => Alert.alert("Coming soon", "Accountant export pack is prepared as a future structured export.")} />
        </Card>
      ) : null}

      {item.provider === "webhooks" || item.provider === "n8n" ? (
        <Card>
          <Text tone="title">Webhook foundation</Text>
          <Text tone="muted">Prepared event types. Logs will show safe previews only, not full customer records or secrets.</Text>
          {webhookEventTypes.map((event) => <Text key={event}>{event}</Text>)}
        </Card>
      ) : null}

      <Card>
        <Text tone="title">Actions</Text>
        {status === "available" ? <Button title="Set up" icon="settings-outline" onPress={() => item.provider === "public_business_card" ? router.push("/settings/public-business-profile" as never) : Alert.alert("Available", "This integration is available through the related Pocket OS action.")} /> : null}
        {status === "connected" ? <Button title="Disconnect" icon="close-circle-outline" variant="secondary" onPress={() => Alert.alert("Disconnect placeholder", "Backend disconnect can be connected later.")} /> : null}
        {["coming_soon", "request_this", "requires_setup", "pro_only"].includes(status) || !allowed ? (
          <Button title="Request this integration" icon="construct-outline" onPress={requestIntegration} />
        ) : null}
        <Button title="Learn more" icon="help-circle-outline" variant="secondary" onPress={() => item.helpArticleId ? router.push(`/help/${item.helpArticleId}` as never) : Alert.alert(item.name, item.setupCopy)} />
      </Card>
    </Screen>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.xs
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontWeight: "900",
    textAlign: "right"
  }
});
