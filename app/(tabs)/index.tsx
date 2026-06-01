import { useEffect } from "react";
import { Alert, Linking, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getSmartActionCards } from "@/src/lib/automations";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { SmartActionCard } from "@/src/types/automations";
import { formatDate, formatMoney, isToday } from "@/src/utils/format";

function saveLabel(status: string) {
  if (status === "saving") return "Saving...";
  if (status === "error") return "Could not save. Try again.";
  return "Saved on this phone";
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

function phoneLink(phone?: string) {
  return phone ? phone.replace(/[^\d]/g, "") : "";
}

export default function Home() {
  const { state, saveStatus, updateJobStatus } = useApp();
  const todayJobs = state.jobs.filter((job) => isToday(job.dueDate));
  const recentCustomers = state.customers.slice(0, 5);
  const documents = state.documents ?? [];
  const unpaidDocuments = documents.filter((document) => document.type !== "Quote" && (document.status === "sent" || document.status === "overdue"));
  const automationScan = getSmartActionCards(state, state.automations);
  const followUpsDue = automationScan.cards.filter((card) => card.kind.includes("follow") || card.kind === "payment_reminder").length;
  const todayText = new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const setupComplete = state.setupTasks.every((task) => task.status === "complete");

  useEffect(() => {
    automationScan.cards.forEach((card) => {
      trackEvent("automation_card_seen", { screen: "home", entityType: "automation", status: card.kind }).catch(() => undefined);
    });
  }, [automationScan.cards.map((card) => card.id).join("|")]);

  function markDone(jobId: string) {
    updateJobStatus(jobId, "Completed");
    trackEvent("job_marked_done", { screen: "home", entityType: "job" }).catch(() => undefined);
    Alert.alert("Job done", "Send invoice now?", [
      { text: "Not now", style: "cancel" },
      { text: "Create invoice", onPress: () => router.push("/documents/create" as never) }
    ]);
  }

  function handleSmartAction(card: SmartActionCard) {
    trackEvent("automation_action_clicked", { screen: "home", entityType: "automation", status: card.kind }).catch(() => undefined);
    if (card.kind === "new_job") {
      router.push("/jobs/add");
      return;
    }
    if (card.kind === "daily_summary") {
      router.push("/(tabs)/assistant" as never);
      return;
    }
    if (card.kind === "create_invoice") {
      router.push("/documents/create" as never);
      return;
    }
    if (card.kind === "view_job" && card.targetId) {
      router.push(`/jobs/${card.targetId}` as never);
      return;
    }
    if ((card.kind === "quote_follow_up" || card.kind === "payment_reminder") && card.targetId) {
      Alert.alert(card.title, card.messageDraft ?? "Message draft ready.", [
        { text: "View", onPress: () => router.push(`/documents/${card.targetId}` as never) },
        { text: "OK", style: "cancel" }
      ]);
      return;
    }
    if (card.messageDraft) {
      Alert.alert(card.title, card.messageDraft);
      return;
    }
    Alert.alert(card.title, card.text);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.grow}>
          <Text tone="headline">{greeting()}, {state.profile.ownerName || "there"}</Text>
          <Text tone="muted">Here's what needs attention today.</Text>
          <Text tone="muted">{state.profile.businessName || "Your business"} - {todayText}</Text>
        </View>
        <Text tone="muted">{saveLabel(saveStatus)}</Text>
      </View>

      <Button title="+ New Job" icon="add-circle-outline" testID="home.newJobButton" onPress={() => router.push("/jobs/add")} style={styles.newJobButton} />
      <Button title="Smart Search" icon="search-outline" variant="secondary" onPress={() => router.push("/search" as never)} />

      <Card style={styles.flowCard}>
        <Text tone="label" style={styles.flowLabel}>Job to cash</Text>
        <View style={styles.flowRow}>
          {["New job", "Scheduled", "Done", "Invoice", "Paid"].map((item, index) => (
            <View key={item} style={styles.flowStep}>
              <View style={[styles.flowDot, index <= 1 && styles.flowDotActive]} />
              <Text style={styles.flowText}>{item}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.nextCard}>
        <Text tone="title">Do This Next</Text>
        {!setupComplete ? (
          <ActionCard
            title="Finish your setup"
            copy="Business details, imports, calendar, reminders, invoices, and assistant style are all in one place."
            button="Setup Centre"
            icon="list-outline"
            onPress={() => router.push("/settings/setup-centre" as never)}
          />
        ) : null}
        {automationScan.cards.length ? automationScan.cards.map((card) => (
          <ActionCard
            key={card.id}
            testID={`home.smartAction.${card.kind}`}
            title={card.title}
            copy={card.text}
            button={card.buttonLabel}
            icon={card.icon}
            onPress={() => handleSmartAction(card)}
          />
        )) : null}
        {!state.customers.length ? (
          <ActionCard
            title="Import your client list"
            copy="Bring in your existing customers so Pocket OS can help you follow up."
            button="Import Clients"
            icon="cloud-upload-outline"
            onPress={() => router.push("/settings/import-data" as never)}
          />
        ) : null}
        {!state.jobs.length ? (
          <ActionCard
            title="Add or import current jobs"
            copy="Start with today's work, or paste a list of open jobs."
            button="Import Jobs"
            icon="briefcase-outline"
            onPress={() => router.push("/settings/import-data" as never)}
          />
        ) : null}
        {!state.automations.some((automation) => automation.enabled) ? (
          <ActionCard
            title="Turn on quote follow-ups"
            copy="Pocket OS can remind you before work goes cold."
            button="Setup Automations"
            icon="sparkles-outline"
            onPress={() => router.push("/settings/automation-setup" as never)}
          />
        ) : null}
        {state.customers.length && !state.jobs.length ? (
          <ActionCard
            title="Follow up old clients"
            copy="You have clients saved. Start with a quick follow-up."
            button="View Clients"
            icon="people-outline"
            onPress={() => router.push("/(tabs)/customers" as never)}
          />
        ) : null}
        {!automationScan.cards.length && state.customers.length && state.jobs.length ? (
          <ActionCard
            title="You're clear for now"
            copy="Add the next job when someone calls or WhatsApps."
            button="New job"
            icon="add-circle-outline"
            onPress={() => router.push("/jobs/add")}
          />
        ) : null}
      </Card>

      <Card>
        <View style={styles.sectionHeader}>
          <Text tone="title">Today's Work</Text>
          <Badge label={todayJobs.length ? `${todayJobs.length} today` : "None"} tone={todayJobs.length ? "success" : "neutral"} />
        </View>
        {todayJobs.length ? (
          todayJobs.map((job) => {
            const customer = state.customers.find((item) => item.id === job.customerId);
            const cleanPhone = phoneLink(customer?.phone);
            return (
              <Pressable key={job.id} onPress={() => router.push(`/jobs/${job.id}` as never)}>
                <Card testID="home.todayJobCard" style={styles.jobCard}>
                  <View style={styles.sectionHeader}>
                    <View style={styles.grow}>
                      <Text tone="title">{customer?.name ?? "Customer"}</Text>
                      <Text>{job.title}</Text>
                      <Text tone="muted">{formatDate(job.dueDate)} - {job.status}</Text>
                      <Text tone="muted">{job.latestUpdate ?? (job.status === "Completed" ? "Job done. Invoice not sent." : "Customer has not been updated yet.")}</Text>
                    </View>
                    <Badge label={job.status} tone={job.status === "Completed" || job.status === "Paid" ? "success" : "neutral"} />
                  </View>
                  <View style={styles.jobActions}>
                    <Button title="Call" icon="call-outline" testID="home.todayJob.callButton" variant="secondary" size="normal" onPress={() => cleanPhone ? Linking.openURL(`tel:${cleanPhone}`) : Alert.alert("No phone number", "Add a phone number to call this customer.")} />
                    <Button title="WhatsApp" icon="logo-whatsapp" testID="home.todayJob.whatsappButton" variant="secondary" size="normal" onPress={() => cleanPhone ? Linking.openURL(`https://wa.me/${cleanPhone}`) : Alert.alert("No WhatsApp number", "Add a phone number to WhatsApp this customer.")} />
                    {job.status === "Completed" ? (
                      <Button title="Create Invoice" icon="document-text-outline" testID="home.todayJob.createInvoiceButton" variant="primary" size="normal" onPress={() => router.push("/documents/create" as never)} />
                    ) : (
                      <Button title="Mark Done" icon="checkmark-outline" testID="home.todayJob.markDoneButton" variant="success" size="normal" onPress={() => markDone(job.id)} />
                    )}
                  </View>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <View style={styles.empty}>
            <Text tone="title">No jobs yet.</Text>
            <Text tone="muted">Add your first one in about 20 seconds.</Text>
            <Button title="Add job" icon="add-circle-outline" onPress={() => router.push("/jobs/add")} />
          </View>
        )}
      </Card>

      <Card style={styles.moneyCard}>
        <Text tone="label" style={styles.moneyLabel}>Money Recovery Engine</Text>
        <Text tone="headline" style={styles.moneyText}>{formatMoney(automationScan.moneyWaiting)} waiting</Text>
        <Text style={styles.moneyText}>Forgotten money, quote follow-ups, and done jobs that still need invoices.</Text>
        <MoneyRecoveryRow label={`${automationScan.unpaidInvoices} unpaid invoice${automationScan.unpaidInvoices === 1 ? "" : "s"}`} action="Send Reminder" onPress={() => router.push("/(tabs)/money" as never)} />
        <MoneyRecoveryRow label={`${automationScan.completedJobsNotInvoiced} completed job${automationScan.completedJobsNotInvoiced === 1 ? "" : "s"} not invoiced`} action="Create Invoice" onPress={() => router.push("/documents/create" as never)} />
        <MoneyRecoveryRow label={`${automationScan.quotesWaiting} quote${automationScan.quotesWaiting === 1 ? "" : "s"} need follow-up`} action="Follow Up Quote" onPress={() => router.push("/(tabs)/money" as never)} />
        <MoneyRecoveryRow label={`${automationScan.clientsToFollowUp} client${automationScan.clientsToFollowUp === 1 ? "" : "s"} could be rebooked`} action="Message Client" onPress={() => router.push("/(tabs)/customers" as never)} />
      </Card>

      <Card>
        <View style={styles.sectionHeader}>
          <View style={styles.grow}>
            <Text tone="title">Business Pulse</Text>
            <Text tone="muted">Small things that can cost you money.</Text>
          </View>
          <Button title="Open" icon="pulse-outline" size="small" variant="secondary" onPress={() => router.push("/business-pulse" as never)} />
        </View>
        <Pulse label="Jobs waiting" value={state.jobs.filter((job) => job.status !== "Completed" && job.status !== "Paid").length} />
        <Pulse label="Quotes not followed up" value={automationScan.quotesWaiting} />
        <Pulse label="Invoices unpaid" value={automationScan.unpaidInvoices} />
        <Pulse label="Done jobs not invoiced" value={automationScan.completedJobsNotInvoiced} />
        <Pulse label="Clients to follow up" value={automationScan.clientsToFollowUp} />
        <Pulse label="Follow-ups due" value={followUpsDue} />
      </Card>

      {recentCustomers.length ? (
        <Card>
          <Text tone="title">Recent Customers</Text>
          <View style={styles.customerRow}>
            {recentCustomers.map((customer) => (
              <Button key={customer.id} title={customer.name} icon="person-outline" variant="secondary" size="small" onPress={() => router.push("/jobs/add")} />
            ))}
          </View>
        </Card>
      ) : null}

      {(unpaidDocuments.length >= 3 || state.jobs.length >= 8) ? (
        <Card style={styles.systemsCard}>
          <Text tone="label" style={styles.systemsLabel}>Pocket OS runs your day. Pine X Systems runs your business.</Text>
          <Text style={styles.systemsText}>
            {unpaidDocuments.length >= 3
              ? "Want payment reminders sent automatically? Pine X Systems can build this into your full business system."
              : "Need staff, stock, scheduling, and customer portals? Pine X Systems builds full operating systems."}
          </Text>
          <Button title="Learn more" icon="arrow-forward-outline" variant="secondary" onPress={() => router.push("/pine-x-systems")} />
        </Card>
      ) : null}
    </Screen>
  );
}

function ActionCard({ title, copy, button, icon, onPress, testID }: { title: string; copy: string; button: string; icon: Parameters<typeof Button>[0]["icon"]; onPress: () => void; testID?: string }) {
  return (
    <View testID={testID} style={styles.actionCard}>
      <View style={styles.grow}>
        <Text tone="title">{title}</Text>
        <Text tone="muted">{copy}</Text>
      </View>
      <Button title={button} icon={icon} testID={testID ? `${testID}.button` : undefined} size="normal" onPress={onPress} />
    </View>
  );
}

function Pulse({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.pulseRow}>
      <Text>{label}</Text>
      <Badge label={String(value)} tone={value ? "warning" : "neutral"} />
    </View>
  );
}

function MoneyRecoveryRow({ label, action, onPress }: { label: string; action: string; onPress: () => void }) {
  return (
    <View style={styles.moneyRecoveryRow}>
      <Text style={styles.moneyText}>{label}</Text>
      <Button title={action} icon="arrow-forward-outline" size="small" variant="secondary" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  newJobButton: {
    minHeight: 76
  },
  flowCard: {
    backgroundColor: "#FFFCF7",
    borderColor: "#EEE7D8"
  },
  flowLabel: {
    color: colors.gold
  },
  flowRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.xs
  },
  flowStep: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs
  },
  flowDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.border
  },
  flowDotActive: {
    backgroundColor: colors.forest
  },
  flowText: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center"
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  nextCard: {
    borderColor: "#DAD8D2"
  },
  actionCard: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: "#FAFAF8",
    borderWidth: 1,
    borderColor: colors.border
  },
  jobCard: {
    elevation: 0,
    shadowOpacity: 0,
    backgroundColor: colors.background
  },
  jobActions: {
    gap: spacing.sm
  },
  empty: {
    gap: spacing.sm,
    paddingVertical: spacing.md
  },
  moneyCard: {
    backgroundColor: "#161A18",
    borderColor: "#161A18"
  },
  moneyLabel: {
    color: "#D8C38A"
  },
  moneyText: {
    color: colors.surface
  },
  moneyRecoveryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.18)",
    paddingTop: spacing.sm
  },
  pulseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  customerRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  systemsCard: {
    backgroundColor: colors.forest,
    borderColor: colors.forest
  },
  systemsLabel: {
    color: "#D8C38A"
  },
  systemsText: {
    color: colors.surface
  }
});
