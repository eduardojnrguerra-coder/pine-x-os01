import { useMemo, useState } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { OptionChip } from "@/src/components/OptionChip";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate, formatMoney } from "@/src/utils/format";

type Mode = "List" | "Calendar";
type CalendarView = "Today" | "Week" | "Month";

function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}

function addDays(base: Date, days: number) {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return date;
}

function jobDate(job: { scheduledAt?: string; dueDate: string }) {
  return new Date(job.scheduledAt ?? job.dueDate);
}

export default function Jobs() {
  const { state, updateSetupTask } = useApp();
  const [mode, setMode] = useState<Mode>("List");
  const [calendarView, setCalendarView] = useState<CalendarView>("Today");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const visibleDates = useMemo(() => {
    if (calendarView === "Today") return [selectedDate];
    if (calendarView === "Week") return Array.from({ length: 7 }, (_, index) => addDays(selectedDate, index));
    return Array.from({ length: 30 }, (_, index) => addDays(selectedDate, index));
  }, [calendarView, selectedDate]);
  const selectedJobs = state.jobs.filter((job) => sameDay(jobDate(job), selectedDate));

  function openCalendar() {
    setMode("Calendar");
    updateSetupTask("calendar", "complete");
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text tone="label">Jobs</Text>
          <Text tone="headline">{mode === "Calendar" ? "Calendar" : "Scheduled work"}</Text>
        </View>
        <Button title="Add job" icon="add-circle-outline" onPress={() => router.push(`/jobs/add?date=${selectedDate.toISOString()}` as never)} />
      </View>

      <View style={styles.chips}>
        {(["List", "Calendar"] as Mode[]).map((item) => (
          <OptionChip key={item} label={item} selected={mode === item} onPress={() => item === "Calendar" ? openCalendar() : setMode(item)} />
        ))}
      </View>

      <PineXAutomationPrompt
        title={mode === "Calendar" ? "Automate booking reminders?" : "Need this job workflow automated?"}
        copy="Pine X Systems can build job status updates, arrival reminders, and customer WhatsApp messages around your workflow."
        locationInApp={mode === "Calendar" ? "Calendar" : "Jobs"}
        prefill={mode === "Calendar" ? "Need automated booking reminders for scheduled jobs." : "Need this job workflow automated with customer updates."}
        compact
      />

      {mode === "Calendar" ? (
        <>
          <View style={styles.chips}>
            {(["Today", "Week", "Month"] as CalendarView[]).map((item) => (
              <OptionChip key={item} label={item} selected={calendarView === item} onPress={() => setCalendarView(item)} />
            ))}
          </View>
          <Card>
            <Text tone="title">Pick a day</Text>
            <View style={styles.dayGrid}>
              {visibleDates.map((date) => {
                const jobsForDay = state.jobs.filter((job) => sameDay(jobDate(job), date)).length;
                return (
                  <Pressable key={date.toISOString()} style={[styles.dayButton, sameDay(date, selectedDate) && styles.daySelected]} onPress={() => setSelectedDate(date)}>
                    <Text style={[styles.dayText, sameDay(date, selectedDate) && styles.dayTextSelected]}>{new Intl.DateTimeFormat("en-ZA", { weekday: "short", day: "numeric" }).format(date)}</Text>
                    <Text tone="muted">{jobsForDay ? `${jobsForDay} job${jobsForDay === 1 ? "" : "s"}` : "Free"}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
          <Card>
            <View style={styles.row}>
              <View style={styles.grow}>
                <Text tone="title">{new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long" }).format(selectedDate)}</Text>
                <Text tone="muted">{selectedJobs.length ? `${selectedJobs.length} scheduled` : "No jobs on this date."}</Text>
              </View>
              <Button title="New Job" icon="add-outline" size="small" onPress={() => router.push(`/jobs/add?date=${selectedDate.toISOString()}` as never)} />
            </View>
            {selectedJobs.map((job) => (
              <Pressable key={job.id} onPress={() => router.push(`/jobs/${job.id}` as never)} style={styles.calendarJob}>
                <View style={styles.grow}>
                  <Text>{job.title}</Text>
                  <Text tone="muted">{job.customerName ?? state.customers.find((customer) => customer.id === job.customerId)?.name ?? "Customer"} - {formatDate(job.dueDate)}</Text>
                </View>
                <Badge label={job.status} tone={job.status === "Completed" || job.status === "Paid" ? "success" : "neutral"} />
              </Pressable>
            ))}
          </Card>
        </>
      ) : (
        state.jobs.map((job) => {
          const customer = state.customers.find((item) => item.id === job.customerId);
          return (
            <Pressable key={job.id} onPress={() => router.push(`/jobs/${job.id}`)}>
              <Card>
                <View style={styles.row}>
                  <Text tone="title" style={styles.title}>{job.title}</Text>
                  <Badge label={job.status} tone={job.status === "Paid" ? "success" : job.status === "In Progress" ? "warning" : "neutral"} />
                </View>
                <Text>{customer?.name ?? job.customerName ?? "No customer selected"}</Text>
                <Text tone="muted">{formatDate(job.dueDate)} - {formatMoney(job.price || job.amount || 0)}</Text>
                <Text tone="muted">{job.latestUpdate ?? (job.status === "Completed" ? "Job done. Invoice not sent." : "Tap to open full job card.")}</Text>
              </Card>
            </Pressable>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  title: {
    flex: 1
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  dayGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  dayButton: {
    width: "31%",
    minHeight: 70,
    justifyContent: "center",
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    backgroundColor: colors.background
  },
  daySelected: {
    borderColor: colors.forest,
    backgroundColor: colors.forest
  },
  dayText: {
    color: colors.ink,
    fontWeight: "900"
  },
  dayTextSelected: {
    color: colors.surface
  },
  calendarJob: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  }
});
