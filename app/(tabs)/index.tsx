import { useEffect } from "react";
import { Alert, Linking, Pressable, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getSmartActionCards } from "@/src/lib/automations";
import { homeSyncLabel } from "@/src/lib/sync/syncStatus";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { getBetaProgress } from "@/src/lib/beta";
import { useApp } from "@/src/state/AppContext";
import { mergePublicProfileWithBusinessProfile, publicProfileShareMessage } from "@/src/lib/growth/publicBusinessProfile";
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
  const { state, saveStatus, updateJobStatus, saveShareEvent } = useApp();
  const todayJobs = state.jobs.filter((job) => isToday(job.dueDate));
  const recentCustomers = state.customers.slice(0, 5);
  const documents = state.documents ?? [];
  const unpaidDocuments = documents.filter((document) => document.type !== "Quote" && (document.status === "sent" || document.status === "overdue"));
  const automationScan = getSmartActionCards(state, state.automations);
  const now = new Date();
  const jobsNeedingAction = state.jobs.filter((job) => {
    const due = new Date(job.dueDate);
    const isOverdue = due < now && job.status !== "Completed" && job.status !== "Paid" && !isToday(job.dueDate);
    const isCompletedNotInvoiced = job.status === "Completed" && job.paymentStatus !== "Paid";
    const isAwaitingPayment = job.paymentStatus === "Unpaid";
    const isTodayWork = isToday(job.dueDate);
    const isMissingQuote = !job.quoteId && job.status !== "Completed" && job.status !== "Paid";
    return isTodayWork || isOverdue || isMissingQuote || isCompletedNotInvoiced || isAwaitingPayment;
  }).slice(0, 4);
  const followUpsDue = automationScan.cards.filter((card) => card.kind.includes("follow") || card.kind === "payment_reminder").length;
  const todayText = new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const setupComplete = state.setupTasks.every((task) => task.status === "complete");
  const betaProgress = getBetaProgress(state);
  const publicProfile = mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId);
  const activationItems = [
    { label: "Add your business name", done: Boolean(state.profile.businessName), route: "/settings/business-details" },
    { label: "Create your first customer", done: state.customers.length > 0, route: "/customers/add" },
    { label: "Create your first job", done: state.jobs.length > 0, route: "/jobs/add" },
    { label: "Send your first quote or invoice", done: state.documents.length > 0, route: "/documents/create" },
    { label: "See Money Waiting", done: automationScan.moneyWaiting > 0 || state.documents.length > 0 || automationScan.completedJobsNotInvoiced > 0, route: "/(tabs)/money" },
    { label: "Share your business card", done: state.shareEvents.some((event) => event.type === "business_card"), route: "/settings/public-business-profile" }
  ];
  const activationDone = activationItems.filter((item) => item.done).length;
  const hasFirstWorkValue = state.jobs.length > 0 || state.documents.length > 0;
  const aiSuggestion = automationScan.completedJobsNotInvoiced > 0
    ? { text: `You have ${automationScan.completedJobsNotInvoiced} completed job${automationScan.completedJobsNotInvoiced === 1 ? "" : "s"} that ${automationScan.completedJobsNotInvoiced === 1 ? "is" : "are"} not invoiced yet.`, button: "Send invoices", route: "/documents/create" }
    : automationScan.unpaidInvoices > 0
      ? { text: `You have ${automationScan.unpaidInvoices} unpaid invoice${automationScan.unpaidInvoices === 1 ? "" : "s"} to follow up.`, button: "Send reminders", route: "/(tabs)/money" }
      : automationScan.quotesWaiting > 0
        ? { text: `You have ${automationScan.quotesWaiting} quote${automationScan.quotesWaiting === 1 ? "" : "s"} waiting for follow-up.`, button: "Follow up", route: "/(tabs)/money" }
        : todayJobs.length > 0
          ? { text: `You have ${todayJobs.length} job${todayJobs.length === 1 ? "" : "s"} on today.`, button: "View today", route: "/(tabs)/jobs" }
          : { text: "No urgent money items yet. Add today's first job when a customer calls.", button: "New Job", route: "/jobs/add" };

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
      { text: "Ask for review", onPress: () => router.push(`/review-request?jobId=${jobId}` as never) },
      { text: "Create invoice", onPress: () => router.push("/documents/create" as never) }
    ]);
  }

  function shareBusinessCard() {
    const message = publicProfileShareMessage(publicProfile);
    Share.share({ message }).catch(() => undefined);
    saveShareEvent({ type: "business_card", target: publicProfile.slug, channel: "share_sheet" });
    trackGrowthEvent("business_card_shared", { screen: "home", source: "business_card", plan: state.currentPlan }).catch(() => undefined);
  }

  function openMoneyWaiting() {
    trackSafeEvent("money_waiting_viewed", { screen: "home", entityType: "growth" }).catch(() => undefined);
    router.push("/(tabs)/money" as never);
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
        <View style={styles.businessHeader}>
          <BusinessLogo logo={state.profile.businessLogo} businessName={state.profile.businessName} variant="thumbnail" size={48} background="light" />
          <View style={styles.grow}>
            <Text tone="title">{state.profile.businessName || "Your business"}</Text>
            <Text tone="muted">{state.auth.mode === "demo" ? "Demo mode - " : ""}{saveStatus === "saving" ? saveLabel(saveStatus) : homeSyncLabel(state)}</Text>
          </View>
        </View>
        <View style={styles.grow}>
          <Text tone="headline">{greeting()}, {state.profile.ownerName || "there"}</Text>
          <Text tone="muted">Here's what needs attention today.</Text>
          <Text tone="muted">{todayText}</Text>
          {!state.profile.businessLogo && activationDone < activationItems.length ? <Button title="Add logo" icon="image-outline" variant="secondary" size="small" onPress={() => router.push("/settings/business-details" as never)} /> : null}
        </View>
      </View>

      {activationDone < activationItems.length ? (
      <Card>
        <View style={styles.sectionHeader}>
          <View style={styles.grow}>
            <Text tone="title">Your business OS is getting ready</Text>
            <Text tone="muted">{activationDone}/6 complete</Text>
          </View>
          <Badge label={`${Math.round((activationDone / activationItems.length) * 100)}% ready`} tone={activationDone >= activationItems.length ? "success" : "neutral"} />
        </View>
        <Text tone="muted">Start with work and money. You can add logo, VAT, automations, and advanced settings later.</Text>
        {hasFirstWorkValue ? (
          <View style={styles.activationWin}>
            <Text tone="title">Nice. Pocket OS can now help you track work and money waiting.</Text>
          </View>
        ) : null}
        {activationItems.map((item) => (
          <Pressable key={item.label} style={styles.activationRow} onPress={() => router.push(item.route as never)}>
            <Badge label={item.done ? "Done" : "Next"} tone={item.done ? "success" : "warning"} />
            <Text style={styles.activationText}>{item.label}</Text>
          </Pressable>
        ))}
      </Card>
      ) : null}

      {state.betaUser?.status === "active" ? (
        <Card>
          <View style={styles.sectionHeader}>
            <View style={styles.grow}>
              <Text tone="label">Closed Beta</Text>
              <Text tone="title">You're testing an early version of Pine X Pocket OS.</Text>
              <Text tone="muted">Your feedback will help shape the app before public launch.</Text>
            </View>
            <Badge label={`Beta setup: ${betaProgress.complete}/${betaProgress.total}`} tone={betaProgress.isComplete ? "success" : "warning"} />
          </View>
          {betaProgress.items.slice(0, 4).map((item) => (
            <Pressable
              key={item.id}
              style={styles.activationRow}
              onPress={() => {
                trackSafeEvent("beta_checklist_started", { screen: "home", status: item.id }).catch(() => undefined);
                router.push(item.route as never);
              }}
            >
              <Badge label={item.done ? "Done" : "Try"} tone={item.done ? "success" : "neutral"} />
              <Text style={styles.activationText}>{item.label}</Text>
            </Pressable>
          ))}
          <View style={styles.jobActions}>
            <Button title="Send Feedback" icon="send-outline" variant="secondary" onPress={() => router.push("/settings/beta-feedback" as never)} />
            {betaProgress.complete >= 7 ? <Button title="Beta Exit Survey" icon="clipboard-outline" variant="secondary" onPress={() => router.push("/settings/beta-exit-survey" as never)} /> : null}
            {betaProgress.isComplete ? <Button title="Join Founding 100" icon="ribbon-outline" onPress={() => router.push("/settings/founding-offer" as never)} /> : null}
          </View>
        </Card>
      ) : null}

      <Card>
        <View style={styles.sectionHeader}>
          <View style={styles.grow}>
            <Text tone="headline">Today</Text>
            <Text tone="muted">Jobs, reminders, and follow-ups for today.</Text>
          </View>
          <Badge label={todayJobs.length ? `${todayJobs.length} today` : "None"} tone={todayJobs.length ? "success" : "neutral"} />
        </View>
        {followUpsDue ? <Text tone="muted">{followUpsDue} follow-up{followUpsDue === 1 ? "" : "s"} need attention.</Text> : <Text tone="muted">No follow-ups due right now.</Text>}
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
        <View style={styles.helpHeader}>
          <Text tone="label" style={styles.moneyLabel}>Money Waiting</Text>
          <HelpIcon articleId="money_waiting" />
        </View>
        <Text tone="headline" style={styles.moneyText}>{formatMoney(automationScan.moneyWaiting)} waiting</Text>
        <Text style={styles.moneyText}>Unpaid invoices, old quotes, and completed jobs you can still turn into cash.</Text>
        <MoneyRecoveryRow label={`${automationScan.unpaidInvoices} unpaid invoice${automationScan.unpaidInvoices === 1 ? "" : "s"}`} action="Send Reminder" onPress={() => {
          trackGrowthEvent("first_money_waiting_action", { screen: "home", source: "unpaid_invoice" }).catch(() => undefined);
          openMoneyWaiting();
        }} />
        <MoneyRecoveryRow label={`${automationScan.completedJobsNotInvoiced} completed job${automationScan.completedJobsNotInvoiced === 1 ? "" : "s"} not invoiced`} action="Create Invoice" onPress={() => {
          trackGrowthEvent("first_money_waiting_action", { screen: "home", source: "completed_job" }).catch(() => undefined);
          router.push("/documents/create" as never);
        }} />
        <MoneyRecoveryRow label={`${automationScan.quotesWaiting} quote${automationScan.quotesWaiting === 1 ? "" : "s"} need follow-up`} action="Follow Up Quote" onPress={() => {
          trackGrowthEvent("first_money_waiting_action", { screen: "home", source: "quote_follow_up" }).catch(() => undefined);
          router.push("/(tabs)/money" as never);
        }} />
        <MoneyRecoveryRow label={`${automationScan.clientsToFollowUp} client${automationScan.clientsToFollowUp === 1 ? "" : "s"} could be rebooked`} action="Message Client" onPress={() => {
          trackGrowthEvent("first_money_waiting_action", { screen: "home", source: "client_follow_up" }).catch(() => undefined);
          router.push("/(tabs)/customers" as never);
        }} />
      </Card>

      <Card>
        <View style={styles.sectionHeader}>
          <View style={styles.grow}>
            <Text tone="headline">Jobs Needing Action</Text>
            <Text tone="muted">Scheduled today, overdue, missing quote, done but not invoiced, or awaiting payment.</Text>
          </View>
          <Badge label={String(jobsNeedingAction.length)} tone={jobsNeedingAction.length ? "warning" : "neutral"} />
        </View>
        {jobsNeedingAction.length ? jobsNeedingAction.map((job) => (
          <Pressable key={job.id} style={styles.actionJobRow} onPress={() => router.push(`/jobs/${job.id}` as never)}>
            <View style={styles.grow}>
              <Text tone="title">{job.title}</Text>
              <Text tone="muted">{job.customerName || "Customer"} - {job.status}</Text>
            </View>
            <Button title={job.status === "Completed" ? "Invoice" : "View"} icon="arrow-forward-outline" size="small" variant="secondary" onPress={() => router.push(job.status === "Completed" ? "/documents/create" as never : `/jobs/${job.id}` as never)} />
          </Pressable>
        )) : (
          <View style={styles.empty}>
            <Text tone="title">Nothing urgent.</Text>
            <Text tone="muted">Jobs that need quotes, invoices, payment, or follow-up will show here.</Text>
          </View>
        )}
      </Card>

      <Card>
        <Text tone="headline">Quick Actions</Text>
        <View style={styles.quickGrid}>
          <Button title="New Job" icon="add-circle-outline" onPress={() => router.push("/jobs/add")} style={styles.quickButton} />
          <Button title="New Customer" icon="person-add-outline" variant="secondary" onPress={() => router.push("/customers/add")} style={styles.quickButton} />
          <Button title="New Quote" icon="document-text-outline" variant="secondary" onPress={() => router.push("/documents/create?type=quote" as never)} style={styles.quickButton} />
          <Button title="New Invoice" icon="receipt-outline" variant="secondary" onPress={() => router.push("/documents/create?type=invoice" as never)} style={styles.quickButton} />
        </View>
      </Card>

      <Card style={styles.aiCard}>
        <Text tone="label" style={styles.aiLabel}>AI Next Best Action</Text>
        <Text tone="title" style={styles.aiText}>{aiSuggestion.text}</Text>
        <Button title={aiSuggestion.button} icon="sparkles-outline" variant="secondary" onPress={() => router.push(aiSuggestion.route as never)} />
      </Card>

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
      <Text style={[styles.moneyText, styles.moneyRecoveryLabel]}>{label}</Text>
      <Button title={action} icon="arrow-forward-outline" size="normal" variant="secondary" onPress={onPress} style={styles.moneyRecoveryButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm
  },
  businessHeader: {
    flexDirection: "row",
    alignItems: "center",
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
  activationRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  activationText: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  activationWin: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CFE5D5",
    backgroundColor: "#F2FAF4",
    padding: spacing.md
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
    alignItems: "stretch",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.18)",
    paddingTop: spacing.sm
  },
  moneyRecoveryLabel: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: "800"
  },
  moneyRecoveryButton: {
    alignSelf: "stretch",
    width: "100%"
  },
  helpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  actionJobRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  quickButton: {
    flexGrow: 1,
    minWidth: "46%"
  },
  aiCard: {
    backgroundColor: "#F7F6F2",
    borderColor: "#DFDAD0"
  },
  aiLabel: {
    color: colors.gold
  },
  aiText: {
    color: colors.ink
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
