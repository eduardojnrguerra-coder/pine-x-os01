import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { buildDocumentShareMessage, createPortalToken, customerPortalUrl } from "@/src/lib/customerPortal";
import { isFeatureUnlocked } from "@/src/services/entitlements";
import { buildDocumentHtml } from "@/src/services/documents";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";
import { useState } from "react";

export default function DocumentPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, updateDocumentStatus, convertQuoteToInvoice, setCurrentPlan, saveShareEvent, saveCustomerPortalLink } = useApp();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const document = (state.documents ?? []).find((item) => item.id === id);

  if (!document) {
    return (
      <Screen>
        <Text tone="headline">Document not found</Text>
      </Screen>
    );
  }
  const activeDocument = document;

  async function createPdf() {
    const html = buildDocumentHtml(activeDocument);
    const result = await Print.printToFileAsync({
      html,
      base64: false
    });
    return result.uri;
  }

  async function pdfAction(action: "Preview PDF" | "WhatsApp share" | "Email send" | "Download PDF") {
    if (!isFeatureUnlocked(state.currentPlan, "canGeneratePdfInvoices")) {
      setUpgradeOpen(true);
      return;
    }
    try {
      const uri = await createPdf();
      if (action === "Preview PDF") {
        await Print.printAsync({ uri });
      } else if (action === "Email send") {
        const subject = `${activeDocument.type} ${activeDocument.number} from ${activeDocument.businessName}`;
        const body = `${whatsappMessage()}\n\nPDF generated from Pine X Pocket OS.`;
        await Linking.openURL(`mailto:${activeDocument.customerEmail || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
      } else if (action === "WhatsApp share") {
        await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(whatsappMessage())}`).catch(() => Sharing.shareAsync(uri));
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: `${activeDocument.type} ${activeDocument.number}` });
      } else {
        await Share.share({ message: `${whatsappMessage()}\n\nPDF saved at: ${uri}` });
      }
      trackEvent(activeDocument.type === "Quote" ? "quote_sent" : "invoice_sent", { screen: "document_preview", entityType: activeDocument.type === "Quote" ? "quote" : "invoice", status: action }).catch(() => undefined);
    } catch (error) {
      console.warn("PDF action failed", error);
      Alert.alert("Could not create PDF", "Please try again. Your quote or invoice is still saved.");
    }
  }

  function whatsappMessage() {
    const summary = `${activeDocument.type} #${activeDocument.number}\n${activeDocument.jobTitle ? `Work: ${activeDocument.jobTitle}\n` : ""}Total: ${formatMoney(activeDocument.total)}${activeDocument.paymentLink ? `\nPay here: ${activeDocument.paymentLink}` : ""}${activeDocument.quoteApprovalLink ? `\nApprove quote: ${activeDocument.quoteApprovalLink}` : ""}`;
    if (activeDocument.type === "Quote") {
      return `Hi ${activeDocument.customerName}, here's your quote from ${activeDocument.businessName}${activeDocument.jobTitle ? ` for ${activeDocument.jobTitle}` : ""}:\n${summary}${activeDocument.pineXBranding ? "\n\nCreated with Pine X Pocket OS" : ""}`;
    }
    return `Hi ${activeDocument.customerName}, here's your invoice from ${activeDocument.businessName}:\n${summary}${activeDocument.pineXBranding ? "\n\nCreated with Pine X Pocket OS" : ""}`;
  }

  function mockSend(channel: "whatsapp" | "share_sheet") {
    const nextStatus = activeDocument.type === "Quote" ? "sent" : "sent";
    updateDocumentStatus(activeDocument.id, nextStatus);
    saveShareEvent({ type: "document", target: activeDocument.id, channel });
    trackGrowthEvent(activeDocument.type === "Quote" ? "quote_sent" : "invoice_sent", {
      screen: "document_preview",
      entityType: activeDocument.type === "Quote" ? "quote" : "invoice",
      plan: state.currentPlan,
      source: channel
    }).catch(() => undefined);
    if (activeDocument.type !== "Quote") {
      trackGrowthEvent("first_invoice_sent", { screen: "document_preview", entityType: "invoice", plan: state.currentPlan }).catch(() => undefined);
    }
    const message = whatsappMessage();
    if (channel === "whatsapp") {
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`).catch(() => Share.share({ message }));
      return;
    }
    Share.share({ message }).catch(() => undefined);
  }

  function getOrCreateDocumentPortalLink() {
    const isQuote = activeDocument.type === "Quote";
    const existing = state.customerPortalLinks.find((link) =>
      link.status === "active" && (isQuote ? link.quoteId === activeDocument.id : link.invoiceId === activeDocument.id)
    );
    if (existing) return existing;
    return saveCustomerPortalLink({
      customerId: activeDocument.customerId ?? "customer-unknown",
      jobId: activeDocument.jobId,
      quoteId: isQuote ? activeDocument.id : undefined,
      invoiceId: isQuote ? undefined : activeDocument.id,
      type: isQuote ? "quote" : "invoice",
      token: createPortalToken(isQuote ? "quote" : "invoice")
    });
  }

  function shareCustomerDocumentLink() {
    const link = getOrCreateDocumentPortalLink();
    Share.share({ message: buildDocumentShareMessage({ document: activeDocument, token: link.token }) }).catch(() => undefined);
  }

  function copyCustomerDocumentLink() {
    const link = getOrCreateDocumentPortalLink();
    copyTextToClipboard(`${activeDocument.type} link`, customerPortalUrl(link.token));
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.grow}>
          <Text tone="label">Preview</Text>
          <Text tone="headline">{document.type} #{document.number}</Text>
        </View>
        <Badge label={document.status} tone={document.status === "paid" ? "success" : document.status === "overdue" ? "danger" : "neutral"} />
        <HelpIcon articleId={document.type === "Quote" ? "invoice_terms" : "invoice_terms"} />
      </View>

      <Card style={styles.preview}>
        <BusinessLogo logo={state.profile.businessLogo} businessName={document.businessName} variant="document" size={60} background="white" showFallback={false} />
        <Text tone="label">{document.businessName}</Text>
        <Text tone="headline">{document.type}</Text>
        {document.jobTitle ? <Text tone="title">{document.jobTitle}</Text> : null}
        <Text tone="muted">Issue {formatDate(document.issueDate)} - Due {formatDate(document.dueDate)}</Text>
        <View style={styles.divider} />
        <Text tone="title">Bill to</Text>
        <Text>{document.customerName}</Text>
        <Text tone="muted">{document.customerAddress}</Text>
        <Text tone="muted">{document.customerEmail}</Text>
        {document.vatRegistered ? <Text>VAT number: {document.vatNumber || "Not supplied"}</Text> : <Text tone="muted">VAT not charged</Text>}
        <View style={styles.divider} />
        {document.lineItems.map((item) => (
          <View key={item.description} style={styles.row}>
            <View style={styles.grow}>
              <Text>{item.description}</Text>
              <Text tone="muted">{item.quantity} x {formatMoney(item.price)} less {formatMoney(item.discount)}</Text>
            </View>
            <Text>{formatMoney(Math.max(0, item.quantity * item.price - item.discount))}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.totalsBox}>
          <View style={styles.row}><Text>Subtotal</Text><Text>{formatMoney(document.subtotal)}</Text></View>
          <View style={styles.row}><Text>{document.vatRegistered ? "VAT 15%" : "VAT"}</Text><Text>{document.vatRegistered ? formatMoney(document.vatAmount) : "Not charged"}</Text></View>
          <View style={styles.row}><Text tone="title">Total</Text><Text tone="title">{formatMoney(document.total)}</Text></View>
        </View>
        <Text tone="muted">{document.paymentTerms}</Text>
        <Text tone="muted">{document.bankingDetails}</Text>
        <Text>{document.notes}</Text>
        {document.paymentLink ? <Text tone="muted">Payment link: {document.paymentLink}</Text> : null}
        {document.quoteApprovalLink ? <Text tone="muted">Approval link: {document.quoteApprovalLink}</Text> : null}
        {document.pineXBranding ? <Text tone="muted">Created with Pine X Pocket OS - upgrade to Starter to remove this branding.</Text> : null}
      </Card>

      <Card>
        <View style={styles.helpHeader}>
          <Text tone="title">Actions</Text>
          <HelpIcon articleId={document.type === "Quote" ? "invoice_terms" : "money_waiting"} />
        </View>
        <Text tone="muted">Keep this moving: send it, follow it up, collect the money.</Text>
        <Button title="Preview Customer View" icon="eye-outline" onPress={() => router.push(`/portal/document/${document.id}` as never)} />
        <Button title={`Share ${document.type} Link`} icon="share-outline" variant="secondary" onPress={shareCustomerDocumentLink} />
        <Button title={`Copy ${document.type} Link`} icon="copy-outline" variant="secondary" onPress={copyCustomerDocumentLink} />
        {document.type === "Quote" ? (
          <>
            <Button title="Mark quote as sent" icon="send-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "sent")} />
            <Button title="Send WhatsApp quote" icon="logo-whatsapp" variant="secondary" onPress={() => mockSend("whatsapp")} />
            <Button title="Copy quote message" icon="copy-outline" variant="secondary" onPress={() => mockSend("share_sheet")} />
            <Button title="Mark quote as accepted" icon="checkmark-circle-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "accepted")} />
            <Button title="Mark quote declined" icon="close-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "declined")} />
            <Button title="Mark quote expired" icon="time-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "expired")} />
            <Button title="Turn quote into invoice" icon="repeat-outline" onPress={() => convertQuoteToInvoice(document.id)} />
            <Button title="Remind me to follow up quote" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Quote follow-up reminders are ready for local/remote scheduling.")} />
          </>
        ) : (
          <>
            <Button title="Mark invoice as sent" icon="send-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "sent")} />
            <Button title="Send WhatsApp invoice" icon="logo-whatsapp" variant="secondary" onPress={() => mockSend("whatsapp")} />
            <Button title="Copy invoice message" icon="copy-outline" variant="secondary" onPress={() => mockSend("share_sheet")} />
            <Button title="Mark unpaid" icon="hourglass-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "unpaid")} />
            <Button title="Mark part paid" icon="cash-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "part_paid")} />
            <Button title="Mark paid" icon="checkmark-done-outline" testID="document.markPaidButton" variant="success" onPress={() => {
              updateDocumentStatus(document.id, "paid");
              trackEvent("payment_marked_paid", { screen: "document_preview", entityType: "invoice" }).catch(() => undefined);
            }} />
            <Button title="Mark invoice as overdue" icon="alert-circle-outline" testID="document.markOverdueButton" variant="secondary" onPress={() => updateDocumentStatus(document.id, "overdue")} />
            <Button title="Remind me when invoice is due" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Invoice due reminders are ready for local/remote scheduling.")} />
            <Button title="Remind me if invoice is overdue" icon="alarm-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Overdue invoice reminders are ready for local/remote scheduling.")} />
          </>
        )}
        <Button title="Preview PDF" icon="eye-outline" onPress={() => pdfAction("Preview PDF")} />
        <Button title="Share PDF via WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => pdfAction("WhatsApp share")} />
        <Button title="Send PDF by Email" icon="mail-outline" variant="secondary" onPress={() => pdfAction("Email send")} />
        <Button title="Share / Save PDF" icon="download-outline" variant="secondary" onPress={() => pdfAction("Download PDF")} />
      </Card>

      <PineXAutomationPrompt
        title={document.type === "Quote" ? "Want Pocket OS to follow up automatically?" : "Want overdue reminders automated?"}
        copy={document.type === "Quote" ? "Pine X Systems can build automatic quote follow-ups around your sales process." : "Pine X Systems can build overdue invoice reminders around your payment process."}
        locationInApp={document.type === "Quote" ? "Quotes" : "Invoices"}
        prefill={document.type === "Quote" ? "Need automatic quote follow-ups after quotes are sent." : "Need overdue invoice reminders automated."}
        compact
        secondaryLabel="Request Quick Automation"
      />

      <UpgradeModal
        visible={upgradeOpen}
        requiredPlan="pro"
        title="Unlock PDF quote and invoice sharing"
        message="Pro unlocks real PDF quote and invoice generation, sharing, smart follow-ups, reports, and daily business summaries."
        onClose={() => setUpgradeOpen(false)}
        onStartTrial={() => {
          setCurrentPlan("pro");
          setUpgradeOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  preview: {
    backgroundColor: "#FFFCF7",
    borderColor: "#E9E1D2"
  },
  divider: {
    height: 1,
    backgroundColor: colors.border
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  totalsBox: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: "#F5F1E8"
  },
  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  }
});
