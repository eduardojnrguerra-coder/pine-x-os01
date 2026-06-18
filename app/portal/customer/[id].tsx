import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { buildReviewMessage, createPortalToken, customerPortalUrl } from "@/src/lib/customerPortal";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";

export default function CustomerPortalPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, saveCustomerPortalLink, saveReviewRequest } = useApp();
  const customer = id === "demo" ? state.customers[0] : state.customers.find((item) => item.id === id);
  const jobs = customer ? state.jobs.filter((job) => job.customerId === customer.id) : state.jobs.slice(0, 3);
  const documents = customer ? state.documents.filter((document) => document.customerId === customer.id) : state.documents.slice(0, 3);
  const existingLink = customer ? state.customerPortalLinks.find((link) => link.customerId === customer.id && link.type === "customer" && link.status === "active") : undefined;
  const token = existingLink?.token ?? createPortalToken("customer");
  const link = customerPortalUrl(token);

  function ensureLink() {
    if (!customer) return undefined;
    if (existingLink) return existingLink;
    return saveCustomerPortalLink({ customerId: customer.id, type: "customer", token });
  }

  function sharePortal() {
    const saved = ensureLink();
    const message = [
      `Hi ${customer?.name ?? "there"}, here is your customer portal from ${state.profile.businessName || state.publicBusinessProfile.businessName}:`,
      "",
      saved ? customerPortalUrl(saved.token) : link
    ].join("\n");
    Share.share({ message }).catch(() => undefined);
  }

  function sendReviewRequest() {
    if (!state.publicBusinessProfile.reviewLink) {
      Alert.alert("Add review link first", "Add your Google review link first so Pocket OS can help you ask happy customers for reviews.");
      return;
    }
    const message = buildReviewMessage({ customerName: customer?.name, businessName: state.profile.businessName || state.publicBusinessProfile.businessName, reviewLink: state.publicBusinessProfile.reviewLink });
    if (customer) {
      saveReviewRequest({ customerId: customer.id, channel: "whatsapp", message, status: "sent", sentAt: new Date().toISOString() });
    }
    Linking.openURL(`https://wa.me/${(customer?.whatsapp || customer?.phone || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`).catch(() => Share.share({ message }));
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Customer Portal Preview</Text>
      <Text tone="headline">{customer?.name ?? "Customer portal"}</Text>
      <Text tone="muted">Customers can see their active jobs, quotes, invoices, and contact options. Private notes stay hidden.</Text>

      <Card style={styles.businessCard}>
        <BusinessLogo logo={state.profile.businessLogo} businessName={state.profile.businessName || state.publicBusinessProfile.businessName} variant="header" size={52} background="white" />
        <Text tone="label">{state.profile.businessName || state.publicBusinessProfile.businessName}</Text>
        <Text tone="title">Need help or an update?</Text>
        <View style={styles.actions}>
          <Button title="Call" icon="call-outline" variant="secondary" onPress={() => state.publicBusinessProfile.phone ? Linking.openURL(`tel:${state.publicBusinessProfile.phone}`) : Alert.alert("No phone", "Business phone number is not set.")} />
          <Button title="WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => state.publicBusinessProfile.whatsapp ? Linking.openURL(`https://wa.me/${state.publicBusinessProfile.whatsapp.replace(/[^\d]/g, "")}`) : Alert.alert("No WhatsApp", "Business WhatsApp number is not set.")} />
        </View>
      </Card>

      <Card>
        <Text tone="title">Active jobs</Text>
        {jobs.length ? jobs.map((job) => (
          <View key={job.id} style={styles.row}>
            <View style={styles.grow}>
              <Text>{job.title}</Text>
              <Text tone="muted">{formatDate(job.dueDate)}</Text>
            </View>
            <Badge label={job.status} tone={job.status === "Completed" || job.status === "Paid" ? "success" : "warning"} />
          </View>
        )) : <Text tone="muted">No active jobs yet.</Text>}
      </Card>

      <Card>
        <Text tone="title">Quotes & invoices</Text>
        {documents.length ? documents.map((document) => (
          <View key={document.id} style={styles.row}>
            <View style={styles.grow}>
              <Text>{document.type} #{document.number}</Text>
              <Text tone="muted">{formatMoney(document.total)}</Text>
            </View>
            <Badge label={document.status} tone={document.status === "paid" || document.status === "accepted" ? "success" : document.status === "overdue" ? "danger" : "neutral"} />
          </View>
        )) : <Text tone="muted">No quotes or invoices yet.</Text>}
      </Card>

      <Card>
        <Text tone="title">Review request</Text>
        {state.publicBusinessProfile.reviewLink ? (
          <Button title="Send review request" icon="star-outline" onPress={sendReviewRequest} />
        ) : (
          <>
            <Text tone="muted">Add your Google review link first so Pocket OS can help you ask happy customers for reviews.</Text>
            <Button title="Open Customer Portal Settings" icon="settings-outline" variant="secondary" onPress={() => router.push("/settings/customer-portal" as never)} />
          </>
        )}
      </Card>

      <Card>
        <Text tone="title">Share customer portal</Text>
        <Text tone="muted">Future public link: {link}</Text>
        <Button title="Share Customer Portal" icon="share-outline" onPress={sharePortal} />
        <Button title="Copy Customer Portal" icon="copy-outline" variant="secondary" onPress={() => copyTextToClipboard("Customer portal link", link)} />
        {state.currentPlan === "free" ? <Text tone="muted">Powered by Pine X Pocket OS</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  businessCard: { backgroundColor: "#FFFCF7", borderColor: "#E9E1D2" },
  actions: { gap: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm, alignItems: "center", paddingVertical: spacing.sm },
  grow: { flex: 1 }
});
