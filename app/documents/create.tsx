import { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Switch, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { completeFlowTimer, startFlowTimer, trackEvent } from "@/src/lib/analytics/analytics";
import { rememberItemToLineItem, searchRememberBook } from "@/src/lib/ai/rememberSearch";
import { canCreateDocument, canRemoveBranding } from "@/src/lib/billing/usageLimits";
import { createMoneyDocument, calculateDocumentTotals } from "@/src/services/documents";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { DocumentType, PricingMode } from "@/src/types";
import { formatMoney } from "@/src/utils/format";

export default function CreateDocument() {
  const params = useLocalSearchParams<{ rememberItemId?: string }>();
  const { state, addDocument, setCurrentPlan, addRememberItem } = useApp();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [type, setType] = useState<DocumentType>("Quote");
  const [customerId, setCustomerId] = useState(state.customers[0]?.id ?? "");
  const [vatRegistered, setVatRegistered] = useState(Boolean(state.profile.vatRegistered));
  const [vatNumber, setVatNumber] = useState(state.profile.vatNumber ?? "");
  const [pricingMode, setPricingMode] = useState<PricingMode>("vatExclusive");
  const [description, setDescription] = useState("Service work");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("1250");
  const [discount, setDiscount] = useState("0");
  const [paymentTerms, setPaymentTerms] = useState("Payment due within 7 days.");
  const [bankingDetails, setBankingDetails] = useState(state.profile.bankingDetails ?? "");
  const [notes, setNotes] = useState("");
  const [rememberQuery, setRememberQuery] = useState("");

  const item = {
    description,
    quantity: Number(quantity) || 0,
    price: Number(price) || 0,
    discount: Number(discount) || 0
  };
  const totals = calculateDocumentTotals([item], vatRegistered, pricingMode);
  const rememberResults = useMemo(() => {
    const scoped = state.rememberItems.filter((rememberItem) => rememberItem.userId === state.currentUser.id && (!state.businessId || rememberItem.businessId === state.businessId));
    return rememberQuery.trim()
      ? searchRememberBook(rememberQuery, scoped, state.customers).slice(0, 5)
      : scoped.filter((rememberItem) => ["service", "part", "product", "price"].includes(rememberItem.type)).slice(0, 5);
  }, [rememberQuery, state.businessId, state.currentUser.id, state.customers, state.rememberItems]);

  useEffect(() => {
    startFlowTimer("time_to_invoice_created").catch(() => undefined);
  }, []);

  useEffect(() => {
    const rememberItemId = typeof params.rememberItemId === "string" ? params.rememberItemId : "";
    const saved = state.rememberItems.find((rememberItem) => rememberItem.id === rememberItemId && rememberItem.userId === state.currentUser.id);
    if (saved) applyRememberItem(saved);
  }, [params.rememberItemId, state.currentUser.id, state.rememberItems]);

  function applyRememberItem(saved: (typeof state.rememberItems)[number]) {
    const lineItem = rememberItemToLineItem(saved);
    setDescription(lineItem.description);
    setQuantity(String(lineItem.quantity));
    setPrice(String(lineItem.price));
    setDiscount(String(lineItem.discount));
    setNotes((current) => current || (saved.description ? `From Remember Book: ${saved.description}` : ""));
  }

  function save() {
    const allowed = canCreateDocument(state);
    if (!allowed.allowed) {
      setUpgradeOpen(true);
      Alert.alert("Upgrade when ready", allowed.reason);
      return;
    }

    const customer = state.customers.find((current) => current.id === customerId);
    const document = createMoneyDocument({
      type,
      profile: state.profile,
      customer,
      vatRegistered,
      vatNumber,
      pricingMode,
      items: [item],
      paymentTerms,
      bankingDetails,
      notes,
      pineXBranding: !canRemoveBranding(state)
    });
    const id = addDocument(document);
    trackEvent(type === "Quote" ? "quote_created" : "invoice_created", { screen: "documents/create", entityType: type === "Quote" ? "quote" : "invoice" }).catch(() => undefined);
    if (type === "Invoice") completeFlowTimer("time_to_invoice_created").catch(() => undefined);
    Alert.alert("Document created", `${document.type} ${document.number} is ready to preview.`);
    router.replace(`/documents/${id}` as never);
  }

  function saveLineItemToRememberBook() {
    addRememberItem({
      type: "service",
      title: description.trim() || "Saved line item",
      description: notes.trim() || `Saved from ${type.toLowerCase()} line item.`,
      price: Number(price) || undefined,
      quantity: Number(quantity) || undefined,
      tags: ["line item", type.toLowerCase()],
      source: "invoice"
    });
    Alert.alert("Saved", "Saved. You can search for this later.");
  }

  return (
    <Screen>
      <Text tone="label">Quote & invoice generator</Text>
      <Text tone="headline">Create a document that helps you get paid</Text>
      <Text tone="muted">Use quotes to win work, invoices to collect, and tax invoices only when your business is VAT registered.</Text>
      <Card>
        <Text tone="title">Document type</Text>
        <View style={styles.chips}>
          {(["Quote", "Invoice"] as DocumentType[]).map((itemType) => (
            <OptionChip key={itemType} testID={`document.type.${itemType.toLowerCase()}`} label={itemType} selected={type === itemType} onPress={() => setType(itemType)} />
          ))}
        </View>
        <View style={styles.toggle}>
          <View style={styles.grow}>
            <Text>VAT registered</Text>
            <Text tone="muted">Turn this on only if your business is VAT registered with SARS.</Text>
          </View>
          <Switch
            testID="document.vatToggle"
            value={vatRegistered}
            onValueChange={(enabled) => {
              setVatRegistered(enabled);
              if (enabled) trackEvent("vat_enabled", { screen: "documents/create", entityType: "invoice" }).catch(() => undefined);
            }}
          />
        </View>
        {vatRegistered ? (
          <>
            <Field testID="document.vatNumberInput" label="VAT number" value={vatNumber} onChangeText={setVatNumber} />
            <View style={styles.chips}>
              <OptionChip label="VAT exclusive" selected={pricingMode === "vatExclusive"} onPress={() => setPricingMode("vatExclusive")} />
              <OptionChip label="VAT inclusive" selected={pricingMode === "vatInclusive"} onPress={() => setPricingMode("vatInclusive")} />
            </View>
          </>
        ) : null}
        {!vatRegistered ? (
          <View style={styles.notice}>
            <Text tone="label">Non-VAT invoice</Text>
            <Text tone="muted">VAT will not be charged, and the preview will show “VAT not charged.”</Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text tone="title">Customer</Text>
        <View style={styles.chips}>
          {state.customers.map((customer) => (
            <OptionChip key={customer.id} label={customer.name} selected={customerId === customer.id} onPress={() => setCustomerId(customer.id)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text tone="title">Line item</Text>
        <Field label="Search Remember Book" value={rememberQuery} placeholder="Search saved service, part, or price" onChangeText={setRememberQuery} />
        {rememberResults.length ? (
          <View style={styles.rememberList}>
            {rememberResults.map((rememberItem) => (
              <Button
                key={rememberItem.id}
                title={rememberItem.title}
                icon="bookmark-outline"
                variant="secondary"
                size="small"
                onPress={() => applyRememberItem(rememberItem)}
              />
            ))}
          </View>
        ) : <Text tone="muted">No saved line items found.</Text>}
        <Field testID="document.descriptionInput" label="Description" value={description} onChangeText={setDescription} />
        <Field testID="document.quantityInput" label="Quantity" value={quantity} keyboardType="numeric" onChangeText={setQuantity} />
        <Field testID="document.priceInput" label="Unit price" value={price} keyboardType="numeric" onChangeText={setPrice} />
        <Field testID="document.discountInput" label="Discount" value={discount} keyboardType="numeric" onChangeText={setDiscount} />
        <Button title="Save line item to Remember Book" icon="bookmark-outline" variant="secondary" onPress={saveLineItemToRememberBook} />
      </Card>

      <Card>
        <Text tone="title">Totals</Text>
        <View style={styles.totalRow}><Text>Subtotal</Text><Text>{formatMoney(totals.subtotal)}</Text></View>
        <View style={styles.totalRow}><Text>{vatRegistered ? "VAT 15%" : "VAT"}</Text><Text>{vatRegistered ? formatMoney(totals.vatAmount) : "Not charged"}</Text></View>
        <Text tone="headline">{formatMoney(totals.total)}</Text>
        <Text tone="muted">{type === "Invoice" && vatRegistered ? "This will preview as a Tax Invoice." : "PDF export and sharing unlock on Pro."}</Text>
      </Card>

      <Card>
        <Field testID="document.paymentTermsInput" label="Payment terms" value={paymentTerms} onChangeText={setPaymentTerms} />
        <Field testID="document.bankingDetailsInput" label="Banking details" value={bankingDetails} multiline onChangeText={setBankingDetails} />
        <Field testID="document.notesInput" label="Notes" value={notes} multiline onChangeText={setNotes} />
        <Button title="Create and preview" icon="document-text-outline" testID="document.createPreviewButton" onPress={save} />
      </Card>

      <UpgradeModal
        visible={upgradeOpen}
        requiredPlan="starter"
        title="Free includes 3 documents per month"
        message="Starter unlocks unlimited quotes and invoices. Pro adds tax invoice PDF and sharing placeholders."
        onClose={() => setUpgradeOpen(false)}
        onStartTrial={() => {
          setCurrentPlan("pro");
          setUpgradeOpen(false);
        }}
        onUnlockPlan={() => {
          setCurrentPlan("starter");
          setUpgradeOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  toggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  notice: {
    gap: spacing.xs,
    borderRadius: 8,
    padding: spacing.sm,
    backgroundColor: colors.background
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  rememberList: {
    gap: spacing.sm
  }
});
