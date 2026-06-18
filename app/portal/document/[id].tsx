import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { buildDocumentShareMessage, createPortalToken, customerPortalUrl, safePaymentSummary } from "@/src/lib/customerPortal";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";

export default function DocumentCustomerViewPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, saveCustomerPortalLink, saveQuoteAcceptance, updateDocumentStatus } = useApp();
  const document = state.documents.find((item) => item.id === id) ?? state.documents[0];
  const documentKind = document?.type === "Quote" ? "quote" : "invoice";
  const existingLink = document ? state.customerPortalLinks.find((link) => (documentKind === "quote" ? link.quoteId === document.id : link.invoiceId === document.id) && link.status === "active") : undefined;
  const token = existingLink?.token ?? createPortalToken(documentKind);
  const link = customerPortalUrl(token);

  if (!document) {
    return (
      <Screen>
        <Text tone="headline">No quote or invoice to preview yet</Text>
        <Button title="Back" icon="arrow-back-outline" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  function ensureLink() {
    if (existingLink) return existingLink;
    return saveCustomerPortalLink({
      customerId: document.customerId ?? "customer-unknown",
      jobId: document.jobId,
      quoteId: documentKind === "quote" ? document.id : undefined,
      invoiceId: documentKind === "invoice" ? document.id : undefined,
      type: documentKind,
      token
    });
  }

  function shareDocument() {
    const saved = ensureLink();
    Share.share({ message: buildDocumentShareMessage({ document, token: saved.token }) }).catch(() => undefined);
  }

  function acceptQuote() {
    saveQuoteAcceptance({
      quoteId: document.id,
      customerId: document.customerId,
      customerName: document.customerName,
      customerPhone: "",
      notes: "Accepted from customer preview placeholder."
    });
    updateDocumentStatus(document.id, "accepted");
    Alert.alert("Quote accepted", "Quote accepted. The business will contact you to confirm the next step.");
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Customer View Preview</Text>
      <Text tone="headline">{document.type} #{document.number}</Text>
      <Text tone="muted">Customer-facing preview. Internal notes are hidden.</Text>

      <Card style={styles.previewCard}>
        <BusinessLogo logo={state.profile.businessLogo} businessName={document.businessName} variant="document" size={56} background="white" showFallback={false} />
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="label">{document.businessName}</Text>
            <Text tone="headline">{formatMoney(document.total)}</Text>
          </View>
          <Badge label={document.status} tone={document.status === "paid" || document.status === "accepted" ? "success" : document.status === "overdue" ? "danger" : "warning"} />
        </View>
        <Text tone="title">{document.customerName}</Text>
        {document.jobTitle ? <Text tone="muted">Work: {document.jobTitle}</Text> : null}
        <Text tone="muted">Issued {formatDate(document.issueDate)} - Due {formatDate(document.dueDate)}</Text>
      </Card>

      <Card>
        <Text tone="title">Summary</Text>
        {document.lineItems.map((item, index) => (
          <View key={`${item.description}-${index}`} style={styles.lineItem}>
            <View style={styles.grow}>
              <Text>{item.description}</Text>
              <Text tone="muted">{item.quantity} x {formatMoney(item.price)}</Text>
            </View>
            <Text>{formatMoney(Math.max(0, item.quantity * item.price - item.discount))}</Text>
          </View>
        ))}
        <View style={styles.totalBox}>
          <View style={styles.row}><Text>Subtotal</Text><Text>{formatMoney(document.subtotal)}</Text></View>
          <View style={styles.row}><Text>{document.vatRegistered ? "VAT" : "VAT"}</Text><Text>{document.vatRegistered ? formatMoney(document.vatAmount) : "Not charged"}</Text></View>
          <View style={styles.row}><Text tone="title">Total</Text><Text tone="title">{formatMoney(document.total)}</Text></View>
        </View>
        <Text tone="muted">{document.paymentTerms}</Text>
      </Card>

      {documentKind === "quote" ? (
        <Card>
          <Text tone="title">Accept quote</Text>
          <Text tone="muted">The customer can accept this quote. For now this creates a local/mock quote acceptance record.</Text>
          <Button title="Accept Quote" icon="checkmark-circle-outline" variant="success" onPress={acceptQuote} />
        </Card>
      ) : (
        <Card>
          <Text tone="title">Payment instructions</Text>
          <Text>{safePaymentSummary(state.paymentSettings)}</Text>
          {state.paymentSettings?.paymentLink ? <Button title="Open Payment Link" icon="card-outline" onPress={() => Linking.openURL(state.paymentSettings.paymentLink)} /> : null}
          <Button title="Proof of payment upload" icon="cloud-upload-outline" variant="secondary" onPress={() => Alert.alert("Coming soon", "Proof of payment upload is coming soon.")} />
          <Button title="Contact business" icon="logo-whatsapp" variant="secondary" onPress={() => state.publicBusinessProfile.whatsapp ? Linking.openURL(`https://wa.me/${state.publicBusinessProfile.whatsapp.replace(/[^\d]/g, "")}`) : Alert.alert("No WhatsApp", "Business WhatsApp number is not set.")} />
        </Card>
      )}

      <Card>
        <Text tone="title">Share customer link</Text>
        <Text tone="muted">Future public link: {link}</Text>
        <Button title={`Share ${document.type} Link`} icon="share-outline" onPress={shareDocument} />
        <Button title={`Copy ${document.type} Link`} icon="copy-outline" variant="secondary" onPress={() => copyTextToClipboard(`${document.type} link`, link)} />
        {documentKind === "invoice" ? <Button title="Mark Paid" icon="checkmark-done-outline" variant="success" onPress={() => updateDocumentStatus(document.id, "paid")} /> : null}
        {state.currentPlan === "free" ? <Text tone="muted">{documentKind === "quote" ? "Created with Pine X Pocket OS" : "Managed with Pine X Pocket OS"}</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewCard: { backgroundColor: "#FFFCF7", borderColor: "#E9E1D2" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: spacing.sm },
  grow: { flex: 1 },
  lineItem: { flexDirection: "row", gap: spacing.sm, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  totalBox: { gap: spacing.sm, borderRadius: 12, padding: spacing.md, backgroundColor: colors.background }
});
