import { useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { addJobToCalendar, calendarNeedsDevelopmentBuild, getOrCreatePocketCalendar, loadCalendars } from "@/src/lib/integrations/calendar";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { PhoneCalendar } from "@/src/types/calendar";
import { formatDate } from "@/src/utils/format";

export default function CalendarSync() {
  const { state, updateCalendarSync, updateJob, updateSetupTask } = useApp();
  const [calendars, setCalendars] = useState<PhoneCalendar[]>([]);
  const [selection, setSelection] = useState<Record<string, boolean>>({});
  const [step, setStep] = useState<"intro" | "choose" | "jobs" | "preview">("intro");
  const [busy, setBusy] = useState(false);
  const datedJobs = state.jobs.filter((job) => job.scheduledAt || job.dueDate);
  const selectedJobs = datedJobs.filter((job) => selection[job.id]);

  async function connectCalendar() {
    if (calendarNeedsDevelopmentBuild()) {
      updateCalendarSync({ status: "development_build_required" });
      Alert.alert("Development build needed", "Calendar Sync must be tested in a development build. Expo Go does not support this calendar feature.");
      return;
    }
    setBusy(true);
    try {
      const rows = await loadCalendars();
      setCalendars(rows);
      updateCalendarSync({ status: "connected", lastConnectedAt: new Date().toISOString() });
      updateSetupTask("connect_calendar", "complete");
      setStep("choose");
    } catch {
      updateCalendarSync({ status: "permission_denied" });
      Alert.alert("Calendar not connected", "Pocket OS still saves jobs locally. You can try Calendar Sync again later.");
    } finally {
      setBusy(false);
    }
  }

  async function choosePocketCalendar() {
    setBusy(true);
    try {
      const calendar = await getOrCreatePocketCalendar();
      updateCalendarSync({
        status: "connected",
        selectedCalendarId: calendar.id,
        selectedCalendarTitle: calendar.title,
        lastConnectedAt: new Date().toISOString()
      });
      updateSetupTask("connect_calendar", "complete");
      Alert.alert("Calendar connected", `${calendar.title} is ready for Pocket OS jobs.`);
    } catch {
      updateCalendarSync({ status: calendarNeedsDevelopmentBuild() ? "development_build_required" : "permission_denied" });
      Alert.alert("Calendar not connected", calendarNeedsDevelopmentBuild() ? "Use a development build to test Calendar Sync." : "Calendar permission was denied.");
    } finally {
      setBusy(false);
    }
  }

  async function addSelectedJobs() {
    if (!state.calendarSync.selectedCalendarId) {
      Alert.alert("Choose calendar", "Connect or choose a calendar first.");
      return;
    }
    setBusy(true);
    let added = 0;
    try {
      for (const job of selectedJobs) {
        const customer = state.customers.find((item) => item.id === job.customerId);
        const eventId = await addJobToCalendar({ calendarId: state.calendarSync.selectedCalendarId, job, customer });
        updateJob(job.id, {
          calendarEventId: eventId,
          calendarSyncEnabled: true,
          calendarSyncStatus: "synced",
          lastCalendarSyncAt: new Date().toISOString()
        });
        added += 1;
      }
      updateSetupTask("jobs_calendar", added ? "complete" : "started");
      Alert.alert("Jobs added", `${added} job${added === 1 ? "" : "s"} added to your phone calendar.`);
      router.back();
    } catch {
      updateCalendarSync({ status: calendarNeedsDevelopmentBuild() ? "development_build_required" : "needs_review" });
      Alert.alert("Could not add jobs", calendarNeedsDevelopmentBuild() ? "Calendar Sync needs a development build." : "Calendar permission or the selected calendar needs review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Phone Calendar</Text>
      <Text tone="headline">Add jobs to your phone calendar.</Text>
      <Text tone="muted">Pocket OS can remind you before each job. Jobs are saved locally even if Calendar is off.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">Calendar status</Text>
            <Text tone="muted">{calendarNeedsDevelopmentBuild() ? "Expo Go note: Calendar Sync must be tested in a development build." : "Choose a calendar for Pocket OS jobs."}</Text>
          </View>
          <Badge label={state.calendarSync.status === "connected" ? "Connected" : state.calendarSync.status === "development_build_required" ? "Dev build needed" : "Not connected"} tone={state.calendarSync.status === "connected" ? "success" : "warning"} />
        </View>
        <Toggle label="Add new scheduled jobs to calendar" value={state.calendarSync.addNewScheduledJobs} onValueChange={(addNewScheduledJobs) => updateCalendarSync({ addNewScheduledJobs })} />
        <Toggle label="Update calendar when job time changes" value={state.calendarSync.updateWhenJobTimeChanges} onValueChange={(updateWhenJobTimeChanges) => updateCalendarSync({ updateWhenJobTimeChanges })} />
        <Toggle label="Ask before adding each time" value={state.calendarSync.askBeforeAdding} onValueChange={(askBeforeAdding) => updateCalendarSync({ askBeforeAdding })} />
      </Card>

      <Button title="Connect Calendar" icon="calendar-outline" loading={busy} onPress={connectCalendar} />
      <Button title="Use Pine X Pocket OS calendar" icon="add-circle-outline" variant="secondary" loading={busy} onPress={choosePocketCalendar} />
      <Button title="Add existing jobs to calendar" icon="briefcase-outline" variant="secondary" onPress={() => setStep("jobs")} />

      {step === "choose" ? (
        <Card>
          <Text tone="title">Choose calendar</Text>
          {calendars.map((calendar) => (
            <Pressable key={calendar.id} style={styles.pickRow} onPress={() => updateCalendarSync({ selectedCalendarId: calendar.id, selectedCalendarTitle: calendar.title, status: "connected" })}>
              <View style={styles.grow}>
                <Text>{calendar.title}</Text>
                <Text tone="muted">{calendar.allowsModifications ? "Can add jobs" : "Read only"}</Text>
              </View>
              <Badge label={state.calendarSync.selectedCalendarId === calendar.id ? "Selected" : "Choose"} tone={state.calendarSync.selectedCalendarId === calendar.id ? "success" : "neutral"} />
            </Pressable>
          ))}
        </Card>
      ) : null}

      {step === "jobs" ? (
        <Card>
          <Text tone="title">Choose which jobs to add.</Text>
          {datedJobs.map((job) => (
            <Pressable key={job.id} style={[styles.pickRow, selection[job.id] && styles.selectedRow]} onPress={() => setSelection((current) => ({ ...current, [job.id]: !current[job.id] }))}>
              <View style={styles.grow}>
                <Text>{job.title}</Text>
                <Text tone="muted">{formatDate(job.scheduledAt ?? job.dueDate)}</Text>
              </View>
              <Badge label={job.calendarEventId ? "Linked" : selection[job.id] ? "Selected" : "Choose"} tone={job.calendarEventId ? "success" : selection[job.id] ? "success" : "neutral"} />
            </Pressable>
          ))}
          <Button title="Preview selected jobs" icon="eye-outline" onPress={() => setStep("preview")} disabled={!selectedJobs.length} />
        </Card>
      ) : null}

      {step === "preview" ? (
        <Card>
          <Text tone="title">Preview calendar events.</Text>
          {selectedJobs.map((job) => (
            <View key={job.id} style={styles.pickRow}>
              <View style={styles.grow}>
                <Text>Job: {job.title} - {job.customerName ?? "Customer"}</Text>
                <Text tone="muted">{formatDate(job.scheduledAt ?? job.dueDate)}</Text>
              </View>
              <Badge label="Ready" tone="success" />
            </View>
          ))}
          <Button title="Add selected jobs" icon="checkmark-outline" variant="success" loading={busy} onPress={addSelectedJobs} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Toggle({ label, value, onValueChange }: { label: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={styles.toggle}>
      <Text>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  pickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  selectedRow: {
    backgroundColor: "#F1F7F0"
  }
});
