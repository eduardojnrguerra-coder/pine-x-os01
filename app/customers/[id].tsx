import { router, useLocalSearchParams } from "expo-router";
import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getBusinessPack } from "@/src/businessPacks";
import { buildReviewMessage, createPortalToken, customerPortalUrl } from "@/src/lib/customerPortal";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";

export default function CustomerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, saveCustomerPortalLink, saveReviewRequest } = useApp();
  const customer = state.customers.find((item) => item.id === id);
  const jobs = state.jobs.filter((job) => job.customerId === id);
  const quotes = state.quotes.filter((quote) => quote.customerId === id);
  const invoices = state.invoices.filter((invoice) => invoice.customerId === id);
  const rememberItems = state.rememberItems.filter((item) => item.customerId === id && item.userId === state.currentUser.id);
  const assets = state.assets.filter((asset) => asset.customerId === id && asset.userId === state.currentUser.id);
  const businessPack = getBusinessPack(state.profile.businessType);

  if (!customer) {
    return (
      <Screen>
        <Text tone="headline">Customer not found</Text>
      </Screen>
    );
  }
  const activeCustomer = customer;

  function getOrCreateCustomerPortalLink() {
    const existing = state.customerPortalLinks.find((link) => link.customerId === activeCustomer.id && link.type === "customer" && link.status === "active");
    if (existing) return existing;
    return saveCustomerPortalLink({ customerId: activeCustomer.id, type: "customer", token: createPortalToken("customer") });
  }

  function shareCustomerPortal() {
    const link = getOrCreateCustomerPortalLink();
    Share.share({
      message: `Hi ${activeCustomer.name}, here is your customer portal from ${state.profile.businessName || state.publicBusinessProfile.businessName}:\n\n${customerPortalUrl(link.token)}`
    }).catch(() => undefined);
  }

  function copyCustomerPortal() {
    const link = getOrCreateCustomerPortalLink();
    copyTextToClipboard("Customer portal link", customerPortalUrl(link.token));
  }

  function sendReviewRequest() {
    if (!state.publicBusinessProfile.reviewLink) {
      Alert.alert("Add review link first", "Add your Google review link first so Pocket OS can help you ask happy customers for reviews.");
      return;
    }
    const message = buildReviewMessage({ customerName: activeCustomer.name, businessName: state.profile.businessName || state.publicBusinessProfile.businessName, reviewLink: state.publicBusinessProfile.reviewLink });
    saveReviewRequest({ customerId: activeCustomer.id, channel: "whatsapp", message, status: "sent", sentAt: new Date().toISOString() });
    Linking.openURL(`https://wa.me/${(activeCustomer.whatsapp || activeCustomer.phone).replace(/[^\d]/g, "")}?text=${encodeURIComponent(message)}`).catch(() => Share.share({ message }));
  }

  return (
    <Screen>
      <Text tone="label">Customer detail</Text>
      <Text tone="headline">{customer.name}</Text>
      <Card>
        <Text>{customer.phone}</Text>
        <Text>{customer.whatsapp}</Text>
        <Text>{customer.email}</Text>
        <Text tone="muted">{customer.address}</Text>
        <Text>{customer.notes}</Text>
      </Card>

      <Card>
        <Text tone="title">Customer Portal</Text>
        <Text tone="muted">Share a simple customer-facing page with this customer's active jobs, quotes, invoices, contact options, and review request.</Text>
        <Button title="Preview Customer Portal" icon="eye-outline" onPress={() => router.push(`/portal/customer/${customer.id}` as never)} />
        <Button title="Share Customer Portal" icon="share-outline" variant="secondary" onPress={shareCustomerPortal} />
        <Button title="Copy Customer Portal" icon="copy-outline" variant="secondary" onPress={copyCustomerPortal} />
        <Button title="Send review request" icon="star-outline" variant="secondary" onPress={sendReviewRequest} />
      </Card>

      <Card>
        <Text tone="title">Remember Book</Text>
        <Text tone="muted">Saved notes, prices, warranties, and items linked to this customer.</Text>
        {rememberItems.length ? rememberItems.map((item) => (
          <View key={item.id} style={styles.row}>
            <View style={styles.grow}>
              <Text>{item.title}</Text>
              <Text tone="muted">{item.description || item.type.replace("_", " ")}</Text>
            </View>
            <Badge label={item.type.replace("_", " ")} tone="neutral" />
          </View>
        )) : <Text tone="muted">No customer notes saved yet.</Text>}
        <Button title="Add customer note" icon="bookmark-outline" variant="secondary" onPress={() => router.push(`/remember/add?type=customer_note&customerId=${customer.id}` as never)} />
      </Card>

      <Card>
        <Text tone="title">{businessPack.assetPluralLabel}</Text>
        {assets.length ? assets.map((asset) => (
          <View key={asset.id} style={styles.row}>
            <View style={styles.grow}>
              <Text>{asset.name}</Text>
              <Text tone="muted">{[asset.make, asset.model, asset.registrationNumber || asset.serialNumber].filter(Boolean).join(" - ") || asset.type}</Text>
            </View>
            <Badge label={asset.type} tone="neutral" />
          </View>
        )) : <Text tone="muted">No {businessPack.assetPluralLabel.toLowerCase()} saved yet. Add one when creating a job.</Text>}
      </Card>

      <Card>
        <Text tone="title">Job history</Text>
        {jobs.length ? jobs.map((job) => (
          <View key={job.id} style={styles.row}>
            <View style={styles.grow}>
              <Text>{job.title}</Text>
              <Text tone="muted">{formatDate(job.dueDate)} - {formatMoney(job.price)}</Text>
            </View>
            <Badge label={job.status} />
          </View>
        )) : <Text tone="muted">No jobs yet.</Text>}
      </Card>

      <Card>
        <Text tone="title">Quote history</Text>
        {quotes.length ? quotes.map((quote) => (
          <View key={quote.id} style={styles.row}>
            <Text>{formatMoney(quote.total)}</Text>
            <Badge label={quote.status} tone="warning" />
          </View>
        )) : <Text tone="muted">No quotes yet.</Text>}
      </Card>

      <Card>
        <Text tone="title">Invoice history</Text>
        {invoices.length ? invoices.map((invoice) => (
          <View key={invoice.id} style={styles.row}>
            <Text>{formatMoney(invoice.total)}</Text>
            <Badge label={invoice.status} tone={invoice.status === "Paid" ? "success" : "danger"} />
          </View>
        )) : <Text tone="muted">No invoices yet.</Text>}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  }
});
