import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getBusinessPack } from "@/src/businessPacks";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { SetupTaskId, SetupStatus } from "@/src/types/setup";

const setupCards: Array<{
  id: SetupTaskId;
  title: string;
  copy: string;
  route: string;
}> = [
  { id: "business_details", title: "Business Details", copy: "Add your business name, service area, and contact details.", route: "/settings/business-details" },
  { id: "business_logo", title: "Business Logo", copy: "Upload your logo once so quotes, invoices, and customer links look professional.", route: "/settings/business-details" },
  { id: "services", title: "Services You Offer", copy: "Add common job types so new jobs are faster.", route: "/settings/services-setup" },
  { id: "clients", title: "Import Clients", copy: "Upload Excel, CSV, or paste a list of clients.", route: "/settings/import-data" },
  { id: "current_jobs", title: "Import Current Jobs", copy: "Bring in open jobs from Excel or documents.", route: "/settings/import-data" },
  { id: "calendar", title: "Calendar Setup", copy: "See jobs by day, week, or month.", route: "/(tabs)/jobs" },
  { id: "connect_contacts", title: "Connect Contacts", copy: "Import existing clients and save new clients to your phone.", route: "/settings/contacts-sync" },
  { id: "connect_calendar", title: "Connect Calendar", copy: "Add jobs to your phone calendar so you do not miss appointments.", route: "/settings/calendar-sync" },
  { id: "contacts_import", title: "Import Clients from Contacts", copy: "Bring in customers you already have on your phone.", route: "/settings/contacts-sync" },
  { id: "jobs_calendar", title: "Add Current Jobs to Calendar", copy: "See your booked work by day and week.", route: "/settings/calendar-sync" },
  { id: "automations", title: "Smart Automations", copy: "Choose what Pocket OS should remind you about.", route: "/settings/automation-setup" },
  { id: "ai_assistant", title: "AI Assistant", copy: "Choose how your assistant should speak and help.", route: "/settings/ai-style" },
  { id: "remember_book", title: "Remember Book", copy: "Save suppliers, parts, prices, and useful job notes.", route: "/remember" },
  { id: "invoice_setup", title: "Invoice Setup", copy: "Set payment terms, VAT status, and invoice notes.", route: "/settings/business-details" },
  { id: "import_data", title: "Import Existing Data", copy: "Bring in clients and jobs safely with preview first.", route: "/settings/import-data" }
];

const moneyTasks: Array<{
  id: SetupTaskId;
  title: string;
  why: string;
  time: string;
  route: string;
}> = [
  { id: "services", title: "Add your services", why: "Helps create jobs and quotes faster.", time: "2 minutes", route: "/settings/services-setup" },
  { id: "business_logo", title: "Add your business logo", why: "Helps quotes, invoices, and public links look professional.", time: "1 minute", route: "/settings/business-details" },
  { id: "clients", title: "Import clients", why: "Helps you find customers to follow up.", time: "2 minutes", route: "/settings/import-data" },
  { id: "current_jobs", title: "Add current jobs", why: "Helps you see what still needs to be done.", time: "3 minutes", route: "/settings/import-data" },
  { id: "invoice_setup", title: "Set invoice terms", why: "Helps you get paid faster.", time: "2 minutes", route: "/settings/business-details" },
  { id: "automations", title: "Turn on unpaid invoice reminders", why: "Helps you chase money without forgetting.", time: "1 minute", route: "/settings/automation-setup" },
  { id: "automations", title: "Turn on quote follow-ups", why: "Helps you win more work.", time: "1 minute", route: "/settings/automation-setup" },
  { id: "automations", title: "Set daily summary", why: "Helps you start the day knowing what matters.", time: "1 minute", route: "/settings/automation-setup" },
  { id: "remember_book", title: "Add useful prices and suppliers", why: "Stops you searching old WhatsApps for details.", time: "2 minutes", route: "/remember" },
  { id: "ai_assistant", title: "Set up AI assistant style", why: "Helps write customer messages in your tone.", time: "1 minute", route: "/settings/ai-style" }
];

function label(status: SetupStatus) {
  if (status === "complete") return "Complete";
  if (status === "started") return "Started";
  return "Not started";
}

export default function SetupCentre() {
  const { state, updateSetupTask } = useApp();
  const businessPack = getBusinessPack(state.profile.businessType);
  const complete = state.setupTasks.filter((task) => task.status === "complete").length;
  const progress = Math.round((complete / state.setupTasks.length) * 100);

  function statusFor(id: SetupTaskId) {
    return state.setupTasks.find((task) => task.id === id)?.status ?? "not_started";
  }

  function openCard(id: SetupTaskId, route: string) {
    if (statusFor(id) === "not_started") updateSetupTask(id, "started");
    router.push(route as never);
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>
      <Text tone="label">Setup Centre</Text>
      <Text tone="headline">{businessPack.name} setup</Text>
      <Text tone="muted">Pocket OS adapts jobs, reminders, prices, and saved info to your business type.</Text>

      <Card>
        <Text tone="label">Business Pack</Text>
        <Text tone="title">{businessPack.name}</Text>
        <Text tone="muted">{businessPack.assetPluralLabel}, {businessPack.jobTypes.slice(0, 4).join(", ")}, reminders, and Remember Book categories are tuned for this business type.</Text>
      </Card>

      <Card style={styles.progressCard}>
        <Text tone="title" style={styles.lightText}>Your business setup is {progress}% complete.</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </Card>

      {setupCards.map((card) => {
        const status = statusFor(card.id);
        return (
          <Card key={card.id}>
            <View style={styles.row}>
              <View style={styles.grow}>
                <Text tone="title">{card.title}</Text>
                <Text tone="muted">{card.copy}</Text>
              </View>
              <Badge label={label(status)} tone={status === "complete" ? "success" : status === "started" ? "warning" : "neutral"} />
            </View>
            <Button title={status === "not_started" ? "Start" : status === "started" ? "Continue" : "Edit"} icon="arrow-forward-outline" onPress={() => openCard(card.id, card.route)} />
          </Card>
        );
      })}

      <Card>
        <Text tone="title">{businessPack.name} Setup</Text>
        {businessPack.setupTasks.map((title, index) => {
          const id: SetupTaskId = index < 2 ? "services" : index < 5 ? "import_data" : "automations";
          const status = statusFor(id);
          return (
            <View key={title} style={styles.moneyRow}>
              <View style={styles.grow}>
                <Text>{title}</Text>
                <Text tone="muted">Tailors Pocket OS for {businessPack.name.toLowerCase()} work.</Text>
              </View>
              <View style={styles.moneyMeta}>
                <Badge label={label(status)} tone={status === "complete" ? "success" : status === "started" ? "warning" : "neutral"} />
                <Button title={status === "not_started" ? "Setup" : "Open"} icon="arrow-forward-outline" size="small" variant="secondary" onPress={() => openCard(id, index < 2 ? "/settings/services-setup" : index < 5 ? "/settings/import-data" : "/settings/automation-setup")} />
              </View>
            </View>
          );
        })}
      </Card>

      <Card>
        <Text tone="title">Make Money Setup</Text>
        {[...businessPack.moneySetupTasks, ...moneyTasks.map((task) => task.title)].map((title, index) => {
          const task = moneyTasks[index % moneyTasks.length];
          const status = statusFor(task.id);
          return (
          <View key={`${title}-${index}`} style={styles.moneyRow}>
            <View style={styles.grow}>
              <Text>{title}</Text>
              <Text tone="muted">{index < businessPack.moneySetupTasks.length ? "Built for this business pack." : task.why}</Text>
            </View>
            <View style={styles.moneyMeta}>
              <Badge label={task.time} tone="neutral" />
              <Badge label={label(status)} tone={status === "complete" ? "success" : status === "started" ? "warning" : "neutral"} />
              <Button title={status === "not_started" ? "Setup" : "Open"} icon="arrow-forward-outline" size="small" variant="secondary" onPress={() => openCard(task.id, task.route)} />
            </View>
          </View>
          );
        })}
      </Card>

      <Card style={styles.roadmapCard}>
        <Text tone="title">Power features coming later</Text>
        {[
          "Customer approval links",
          "Review request automation",
          "Payment links",
          "Stock and parts low warnings",
          "Recurring jobs",
          "Warranty reminders",
          "Technician mode",
          "Photo proof",
          "Supplier price comparison",
          "Profit per job"
        ].map((item) => <Text key={item} tone="muted">- {item}</Text>)}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  progressCard: {
    backgroundColor: colors.ink,
    borderColor: colors.ink
  },
  lightText: {
    color: colors.surface
  },
  progressTrack: {
    height: 10,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.18)"
  },
  progressFill: {
    height: 10,
    borderRadius: 8,
    backgroundColor: "#D8C38A"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  moneyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  moneyMeta: {
    alignItems: "flex-end",
    gap: spacing.xs
  },
  roadmapCard: {
    borderStyle: "dashed"
  }
});
