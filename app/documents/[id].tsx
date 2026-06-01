import { Alert, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { isFeatureUnlocked } from "@/src/services/entitlements";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";
import { useState } from "react";

export default function DocumentPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, updateDocumentStatus, convertQuoteToInvoice, setCurrentPlan } = useApp();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const document = (state.documents ?? []).find((item) => item.id === id);

  if (!document) {
    return (
      <Screen>
        <Text tone="headline">Document not found</Text>
      </Screen>
    );
  }

  function pdfAction(action: string) {
    if (!isFeatureUnlocked(state.currentPlan, "canGeneratePdfInvoices")) {
      setUpgradeOpen(true);
      return;
    }
    Alert.alert(`${action} placeholder`, "PDF generation and sharing can be connected in the next build.");
    trackEvent("invoice_sent_placeholder", { screen: "document_preview", entityType: "invoice", status: action }).catch(() => undefined);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.grow}>
          <Text tone="label">Preview</Text>
          <Text tone="headline">{document.type} #{document.number}</Text>
        </View>
        <Badge label={document.status} tone={document.status === "paid" ? "success" : document.status === "overdue" ? "danger" : "neutral"} />
      </View>

      <Card style={styles.preview}>
        <Text tone="label">{document.businessName}</Text>
        <Text tone="headline">{document.type}</Text>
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
        {document.pineXBranding ? <Text tone="muted">Created with Pine X Pocket OS - upgrade to Starter to remove this branding.</Text> : null}
      </Card>

      <Card>
        <Text tone="title">Actions</Text>
        <Text tone="muted">Keep this moving: send it, follow it up, collect the money.</Text>
        {document.type === "Quote" ? (
          <>
            <Button title="Mark quote as sent" icon="send-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "sent")} />
            <Button title="Mark quote as accepted" icon="checkmark-circle-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "accepted")} />
            <Button title="Turn quote into invoice" icon="repeat-outline" onPress={() => convertQuoteToInvoice(document.id)} />
            <Button title="Remind me to follow up quote" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Quote follow-up reminders are ready for local/remote scheduling.")} />
            <Button title="Cancel quote" icon="close-circle-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "cancelled")} />
          </>
        ) : (
          <>
            <Button title="Money collected" icon="checkmark-done-outline" testID="document.markPaidButton" variant="success" onPress={() => {
              updateDocumentStatus(document.id, "paid");
              trackEvent("payment_marked_paid", { screen: "document_preview", entityType: "invoice" }).catch(() => undefined);
            }} />
            <Button title="Mark invoice as overdue" icon="alert-circle-outline" testID="document.markOverdueButton" variant="secondary" onPress={() => updateDocumentStatus(document.id, "overdue")} />
            <Button title="Remind me when invoice is due" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Invoice due reminders are ready for local/remote scheduling.")} />
            <Button title="Remind me if invoice is overdue" icon="alarm-outline" variant="secondary" onPress={() => Alert.alert("Reminder placeholder", "Overdue invoice reminders are ready for local/remote scheduling.")} />
            <Button title="Cancel invoice" icon="close-circle-outline" variant="secondary" onPress={() => updateDocumentStatus(document.id, "cancelled")} />
          </>
        )}
        <Button title="Preview PDF" icon="eye-outline" onPress={() => pdfAction("Preview PDF")} />
        <Button title="Share via WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => pdfAction("WhatsApp share")} />
        <Button title="Send by Email" icon="mail-outline" variant="secondary" onPress={() => pdfAction("Email send")} />
        <Button title="Download PDF" icon="download-outline" variant="secondary" onPress={() => pdfAction("Download PDF")} />
      </Card>

      <UpgradeModal
        visible={upgradeOpen}
        requiredPlan="pro"
        title="Unlock PDF quote and invoice sharing"
        message="Pro unlocks tax invoice PDF generation placeholders, quote/invoice sharing, smart follow-ups, reports, and daily business summaries."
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
  }
});
