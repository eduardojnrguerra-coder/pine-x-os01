import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getSmartActionCards } from "@/src/lib/automations";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";

export default function Money() {
  const { state } = useApp();
  const scan = getSmartActionCards(state, state.automations);
  const unpaid = state.invoices.filter((invoice) => invoice.status === "Unpaid");
  const paid = state.invoices.filter((invoice) => invoice.status === "Paid");
  const monthlyTotal = paid.reduce((sum, invoice) => sum + invoice.total, 0);
  const quotesWaiting = state.quotes.filter((quote) => quote.status === "Sent");
  const quotesWaitingTotal = quotesWaiting.reduce((sum, quote) => sum + quote.total, 0);
  const documents = state.documents ?? [];
  const quoteDocuments = documents.filter((document) => document.type === "Quote");
  const invoiceDocuments = documents.filter((document) => document.type !== "Quote");
  const unpaidDocumentTotal = invoiceDocuments
    .filter((document) => document.status === "sent" || document.status === "unpaid" || document.status === "part_paid" || document.status === "overdue")
    .reduce((sum, document) => sum + document.total, 0);
  const waitingQuoteDocumentTotal = quoteDocuments
    .filter((document) => document.status === "sent")
    .reduce((sum, document) => sum + document.total, 0);
  const unpaidTotal = unpaid.reduce((sum, invoice) => sum + invoice.total, 0) + unpaidDocumentTotal;
  const moneyWaitingTotal = unpaidTotal + quotesWaitingTotal + waitingQuoteDocumentTotal;

  return (
    <Screen>
      <Text tone="label">Money</Text>
      <Text tone="headline">Money waiting</Text>
      <Text tone="muted">Quotes to follow up, invoices to collect, and done jobs to turn into cash.</Text>
      <View style={styles.quickActions}>
        <Button title="Create Quote" icon="document-text-outline" testID="money.createQuoteButton" onPress={() => router.push("/documents/create?type=quote" as never)} style={styles.quickButton} />
        <Button title="Create Invoice" icon="receipt-outline" testID="money.createInvoiceButton" variant="secondary" onPress={() => router.push("/documents/create?type=invoice" as never)} style={styles.quickButton} />
      </View>

      <Card style={styles.moneyCard}>
        <View style={styles.helpHeader}>
          <Text tone="label" style={styles.moneyLabel}>Money waiting</Text>
          <HelpIcon articleId="money_waiting" />
        </View>
        <Text tone="headline" style={styles.moneyValue}>{formatMoney(moneyWaitingTotal)}</Text>
        <Text style={styles.moneyCopy}>
          {formatMoney(quotesWaitingTotal + waitingQuoteDocumentTotal)} in sent quotes and {formatMoney(unpaidTotal)} in unpaid invoices need attention.
        </Text>
        <Text style={styles.moneyCopy}>
          {scan.completedJobsNotInvoiced} completed job{scan.completedJobsNotInvoiced === 1 ? "" : "s"} ready to invoice.
        </Text>
        <Button title="Schedule payment reminder" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Reminder ready", "A payment reminder can be connected to this invoice next.")} />
      </Card>

      <View style={styles.summary}>
        <Card style={styles.summaryCard}>
          <Text tone="muted">Unpaid</Text>
          <Text tone="title">{formatMoney(unpaidTotal)}</Text>
        </Card>
        <Card style={styles.summaryCard}>
          <Text tone="muted">Collected</Text>
          <Text tone="title">{formatMoney(monthlyTotal)}</Text>
        </Card>
      </View>

      <Card>
        <Text tone="title">Quotes</Text>
        <PineXAutomationPrompt
          title="Automate quote follow-ups"
          copy="Pine X Systems can build quote reminders, follow-up timing, and customer message flows around your quoting process."
          locationInApp="Quotes"
          prefill="Need automatic quote follow-ups for sent quotes."
          compact
        />
        {quoteDocuments.length ? quoteDocuments.map((document) => (
          <View key={document.id} style={styles.item}>
            <View style={styles.grow}>
              <Text>{document.customerName}</Text>
              <Text tone="muted">#{document.number} - {document.status}</Text>
            </View>
            <Button title={formatMoney(document.total)} icon="eye-outline" variant="secondary" onPress={() => router.push(`/documents/${document.id}` as never)} />
          </View>
        )) : state.quotes.length ? state.quotes.map((quote) => {
          const customer = state.customers.find((item) => item.id === quote.customerId);
          return (
            <View key={quote.id} style={styles.item}>
              <View>
                <Text>{customer?.name}</Text>
                <Text tone="muted">{quote.lineItems.length} line item - ready for WhatsApp/email sharing</Text>
              </View>
              <Badge label={`${quote.status} ${formatMoney(quote.total)}`} tone="warning" />
            </View>
          );
        }) : <EmptyMoneyState title="No quotes waiting" copy="When a customer asks for a price, create a quote and follow it up from here." />}
      </Card>

      <Card>
        <Text tone="title">Invoices</Text>
        <PineXAutomationPrompt
          title="Automate payment reminders"
          copy="Pine X Systems can build overdue invoice reminders, payment follow-ups, and customer update flows."
          locationInApp="Invoices"
          prefill="Need automated payment reminders for overdue invoices."
          compact
        />
        {invoiceDocuments.length ? invoiceDocuments.map((document) => (
          <View key={document.id} style={styles.item}>
            <View style={styles.grow}>
              <Text>{document.customerName}</Text>
              <Text tone="muted">#{document.number} - due {formatDate(document.dueDate)}</Text>
            </View>
            <Button title={`${document.status} ${formatMoney(document.total)}`} icon="eye-outline" variant="secondary" onPress={() => router.push(`/documents/${document.id}` as never)} />
          </View>
        )) : state.invoices.length ? state.invoices.map((invoice) => {
          const customer = state.customers.find((item) => item.id === invoice.customerId);
          return (
            <View key={invoice.id} style={styles.item}>
              <View>
                <Text>{customer?.name}</Text>
                <Text tone="muted">Due {formatDate(invoice.dueDate)}</Text>
              </View>
              <Badge label={`${invoice.status} ${formatMoney(invoice.total)}`} tone={invoice.status === "Paid" ? "success" : "danger"} />
            </View>
          );
        }) : <EmptyMoneyState title="No invoices waiting" copy="When a job is done, create an invoice so the work can turn into cash." />}
      </Card>

      <Card style={styles.placeholder}>
        <Text tone="title">Next: expenses and reports</Text>
        <Text tone="muted">Expense capture, VAT summaries, and simple reports are planned for Pro.</Text>
      </Card>
    </Screen>
  );
}

function EmptyMoneyState({ title, copy }: { title: string; copy: string }) {
  return (
    <View style={styles.empty}>
      <Text tone="title">{title}</Text>
      <Text tone="muted">{copy}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: "row",
    gap: spacing.sm
  },
  summaryCard: {
    flex: 1
  },
  quickActions: {
    flexDirection: "row",
    gap: spacing.sm
  },
  quickButton: {
    flex: 1
  },
  item: {
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  placeholder: {
    borderStyle: "dashed"
  },
  moneyCard: {
    backgroundColor: "#161A18",
    borderColor: "#161A18"
  },
  moneyLabel: {
    color: "#D8C38A"
  },
  moneyValue: {
    color: colors.surface
  },
  moneyCopy: {
    color: "#F1E9D8"
  },
  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  empty: {
    gap: spacing.xs,
    paddingVertical: spacing.md
  }
});
