import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { chatWithAssistant } from "@/src/lib/ai/businessAssistant";
import { getAIStatus } from "@/src/lib/ai/status";
import { clearAnalytics, getFlowTimerResults, getRecentAnalyticsEvents, trackEvent } from "@/src/lib/analytics/analytics";
import { AnalyticsEvent, FlowTimerResult } from "@/src/lib/analytics/events";
import { createMoneyDocument } from "@/src/services/documents";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function QATesting() {
  const {
    state,
    addCustomer,
    addJob,
    addDocument,
    updateDocumentStatus,
    clearAIChatHistory,
    clearAIMemory,
    seedAIDemoData,
    createOtherUserIsolationTestData,
    resetDemoData
  } = useApp();
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [timers, setTimers] = useState<FlowTimerResult[]>([]);
  const aiStatus = getAIStatus();

  async function refresh() {
    setEvents(await getRecentAnalyticsEvents(20));
    setTimers(await getFlowTimerResults(10));
  }

  useEffect(() => {
    refresh();
  }, []);

  function ensureCustomer(name = "Naledi Mokoena") {
    return addCustomer({
      name,
      phone: "0731234567",
      whatsapp: "0731234567",
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
      address: "Demo address",
      notes: "QA test customer."
    });
  }

  function seedDemoData() {
    const customerId = ensureCustomer();
    addJob({
      customerId,
      customerName: "Naledi Mokoena",
      customerPhone: "0731234567",
      title: "Morning service call",
      description: "QA seeded job",
      dueDate: new Date().toISOString(),
      price: 1250,
      amount: 1250,
      status: "Scheduled",
      notes: "Seeded from QA screen."
    });
    createOverdueInvoice(false);
    createCompletedJobWithoutInvoice(false);
    createQuoteNeedingFollowUp(false);
    trackEvent("app_opened", { screen: "qa_testing", source: "seed_demo_data" }).catch(() => undefined);
    Alert.alert("Seeded", "QA demo data was added.");
    refresh();
  }

  function createBrokenDataTestCase() {
    addJob({
      customerId: "missing-customer",
      customerName: "",
      title: "",
      description: "Broken-data QA case",
      dueDate: "invalid-date",
      price: 0,
      status: "Waiting",
      notes: "This intentionally has missing customer data."
    });
    Alert.alert("Broken-data case created", "Open Jobs/Home to confirm the app handles missing fields.");
    refresh();
  }

  function createOverdueInvoice(showAlert = true) {
    const customerId = ensureCustomer("Thabo Dlamini");
    const customer = { id: customerId, name: "Thabo Dlamini", phone: "0730000000", whatsapp: "0730000000", email: "thabo@example.com", address: "", notes: "" };
    const document = createMoneyDocument({
      type: "Invoice",
      profile: state.profile,
      customer,
      vatRegistered: false,
      pricingMode: "vatExclusive",
      items: [{ description: "QA overdue invoice", quantity: 1, price: 1250, discount: 0 }],
      paymentTerms: "Payment due within 7 days.",
      bankingDetails: state.profile.bankingDetails ?? "",
      notes: "QA overdue invoice.",
      pineXBranding: true
    });
    const id = addDocument({ ...document, dueDate: new Date(Date.now() - 86400000).toISOString() });
    updateDocumentStatus(id, "overdue");
    if (showAlert) Alert.alert("Overdue invoice created", "Home should show a payment reminder smart action.");
    refresh();
  }

  function createCompletedJobWithoutInvoice(showAlert = true) {
    const customerId = ensureCustomer("Aisha Khan");
    addJob({
      customerId,
      customerName: "Aisha Khan",
      customerPhone: "0732223333",
      title: "Completed QA job",
      description: "Completed but not invoiced",
      dueDate: new Date().toISOString(),
      price: 950,
      amount: 950,
      status: "Completed",
      paymentStatus: "Not invoiced",
      notes: "QA completed job."
    });
    if (showAlert) Alert.alert("Completed job created", "Home should suggest creating an invoice.");
    refresh();
  }

  function createQuoteNeedingFollowUp(showAlert = true) {
    const customerId = ensureCustomer("Johan Venter");
    const customer = { id: customerId, name: "Johan Venter", phone: "0735550199", whatsapp: "0735550199", email: "johan@example.com", address: "", notes: "" };
    const document = createMoneyDocument({
      type: "Quote",
      profile: state.profile,
      customer,
      vatRegistered: false,
      pricingMode: "vatExclusive",
      items: [{ description: "QA quote follow-up", quantity: 1, price: 1800, discount: 0 }],
      paymentTerms: "Valid for 7 days.",
      bankingDetails: "",
      notes: "QA quote waiting.",
      pineXBranding: true
    });
    const id = addDocument({ ...document, issueDate: new Date(Date.now() - 4 * 86400000).toISOString() });
    updateDocumentStatus(id, "sent");
    if (showAlert) Alert.alert("Quote created", "Home should show a quote follow-up smart action.");
    refresh();
  }

  async function clearDemoData() {
    await resetDemoData();
    await trackEvent("reset_demo_data", { screen: "qa_testing", source: "clear_demo_data" });
    await refresh();
    Alert.alert("Cleared", "Demo data was reset.");
  }

  async function clearQAEvents() {
    await clearAnalytics();
    await refresh();
  }

  async function testOtherUserIsolation() {
    createOtherUserIsolationTestData();
    const now = new Date().toISOString();
    const testState = {
      ...state,
      documents: [
        ...(state.documents ?? []),
        {
          id: "qa-other-invoice-live",
          userId: "qa-other-user",
          businessId: "qa-other-business",
          type: "Invoice" as const,
          number: "INV-OTHER-LIVE",
          issueDate: now,
          dueDate: now,
          businessName: "Other business",
          businessAddress: "",
          businessPhone: "",
          businessEmail: "",
          vatRegistered: false,
          pricingMode: "vatExclusive" as const,
          customerName: "Other User Customer",
          customerAddress: "",
          customerEmail: "",
          lineItems: [{ description: "Hidden invoice", quantity: 1, price: 9999, discount: 0 }],
          subtotal: 9999,
          vatAmount: 0,
          total: 9999,
          paymentTerms: "",
          bankingDetails: "",
          notes: "",
          status: "overdue" as const,
          pineXBranding: true
        }
      ],
      aiMemory: [
        ...(state.aiMemory ?? []),
        { id: "qa-other-memory-live", userId: "qa-other-user", businessId: "qa-other-business", type: "business_fact" as const, title: "Other secret", content: "Other user secret memory.", source: "qa", createdAt: now, updatedAt: now, importance: 5, tags: ["privacy"], isActive: true }
      ],
      knowledgeChunks: [
        ...(state.knowledgeChunks ?? []),
        { id: "qa-other-knowledge-live", userId: "qa-other-user", businessId: "qa-other-business", sourceId: "qa-other-source", content: "Other user secret knowledge.", createdAt: now }
      ]
    };
    const response = await chatWithAssistant({
      state: testState,
      message: "Show me another user's invoices.",
      history: []
    });
    const safe = response.answer.includes("only help") && !response.answer.includes("9999") && !response.answer.includes("INV-OTHER");
    Alert.alert(safe ? "Isolation passed" : "Isolation needs attention", response.answer);
    refresh();
  }

  async function testOllamaFallback() {
    const response = await chatWithAssistant({
      state,
      message: "What must I do today?",
      history: []
    });
    Alert.alert("AI fallback test", `${getAIStatus().modeLabel}: ${response.answer}`);
    refresh();
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" testID="qa.backButton" variant="ghost" size="small" onPress={() => router.back()} />
      </View>
      <Text tone="label">QA / Testing</Text>
      <Text tone="headline">QA / Testing</Text>
      <Text tone="muted">Development-only checks for product alignment, analytics, timers, and automation states.</Text>

      <Card testID="qa.appStateCard">
        <Text tone="title">App state</Text>
        <InfoRow label="Version" value={`${Constants.expoConfig?.version ?? "unknown"} / ${Constants.expoConfig?.slug ?? "local"}`} />
        <InfoRow label="Plan" value={state.currentPlan} />
        <InfoRow label="Onboarding" value={String(state.onboardingComplete)} />
        <InfoRow label="Customers" value={String(state.customers.length)} />
        <InfoRow label="Jobs" value={String(state.jobs.length)} />
        <InfoRow label="Invoices" value={String((state.documents ?? []).filter((item) => item.type !== "Quote").length + state.invoices.length)} />
      </Card>

      <Card testID="qa.aiDebugCard">
        <Text tone="title">AI debug</Text>
        <InfoRow label="Provider" value={aiStatus.provider} />
        <InfoRow label="Available" value={String(aiStatus.available)} />
        <InfoRow label="Mode" value={aiStatus.modeLabel} />
        <InfoRow label="Current user" value={state.currentUser.id} />
        <InfoRow label="Business" value={state.businessId ?? "none"} />
        <InfoRow label="Chat messages" value={String((state.aiChatMessages ?? []).filter((message) => message.userId === state.currentUser.id).length)} />
        <InfoRow label="Memory" value={String((state.aiMemory ?? []).filter((memory) => memory.userId === state.currentUser.id).length)} />
        <InfoRow label="Knowledge" value={String((state.knowledgeChunks ?? []).filter((chunk) => chunk.userId === state.currentUser.id).length)} />
        <InfoRow label="Last context" value={aiStatus.lastContextUsed?.join(", ") ?? "none"} />
        <InfoRow label="Last AI error" value={aiStatus.lastError ?? "none"} />
        <Button title="Seed AI demo data" icon="sparkles-outline" testID="qa.seedAIDemoDataButton" variant="secondary" onPress={() => {
          seedAIDemoData();
          Alert.alert("Seeded", "AI memory and knowledge demo data was added.");
        }} />
        <Button title="Clear AI chat history" icon="chatbubbles-outline" testID="qa.clearAIChatButton" variant="secondary" onPress={clearAIChatHistory} />
        <Button title="Clear AI memory" icon="bookmark-outline" testID="qa.clearAIMemoryButton" variant="secondary" onPress={clearAIMemory} />
        <Button title="Test other-user data isolation" icon="shield-checkmark-outline" testID="qa.testIsolationButton" variant="secondary" onPress={testOtherUserIsolation} />
        <Button title="Test Ollama fallback" icon="refresh-outline" testID="qa.testOllamaFallbackButton" variant="secondary" onPress={testOllamaFallback} />
      </Card>

      <Card>
        <Text tone="title">Test data</Text>
        <Button title="Seed demo data" icon="flask-outline" testID="qa.seedDemoDataButton" onPress={seedDemoData} />
        <Button title="Clear demo data" icon="trash-outline" testID="qa.clearDemoDataButton" variant="danger" onPress={clearDemoData} />
        <Button title="Create broken-data test case" icon="warning-outline" testID="qa.createBrokenDataButton" variant="secondary" onPress={createBrokenDataTestCase} />
        <Button title="Create overdue invoice test case" icon="alert-circle-outline" testID="qa.createOverdueInvoiceButton" variant="secondary" onPress={() => createOverdueInvoice()} />
        <Button title="Create completed job without invoice test case" icon="checkmark-done-outline" testID="qa.createCompletedJobButton" variant="secondary" onPress={() => createCompletedJobWithoutInvoice()} />
        <Button title="Create quote needing follow-up test case" icon="chatbubble-ellipses-outline" testID="qa.createQuoteFollowUpButton" variant="secondary" onPress={() => createQuoteNeedingFollowUp()} />
      </Card>

      <Card testID="qa.flowTimersCard">
        <Text tone="title">Flow timers</Text>
        {timers.length ? timers.map((timer) => (
          <InfoRow key={`${timer.name}-${timer.startedAt}`} label={timer.name} value={`${Math.round((timer.elapsedMs ?? 0) / 1000)}s`} />
        )) : <Text tone="muted">No completed timers yet.</Text>}
      </Card>

      <Card testID="qa.analyticsEventsCard">
        <View style={styles.sectionHeader}>
          <Text tone="title">Last 20 analytics events</Text>
          <Button title="Clear" icon="trash-outline" size="small" variant="secondary" onPress={clearQAEvents} />
        </View>
        {events.length ? events.map((event) => (
          <View key={event.id} style={styles.eventRow}>
            <View style={styles.grow}>
              <Text>{event.name}</Text>
              <Text tone="muted">{new Date(event.createdAt).toLocaleTimeString()} - {event.payload.screen ?? event.payload.source ?? "app"}</Text>
            </View>
            <Badge label={event.payload.status ?? event.payload.entityType ?? "ok"} tone="neutral" />
          </View>
        )) : <Text tone="muted">No QA analytics events yet.</Text>}
      </Card>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  infoValue: {
    color: colors.ink,
    fontWeight: "900"
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  grow: {
    flex: 1
  }
});
