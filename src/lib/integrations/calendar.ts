import Constants from "expo-constants";
import * as Calendar from "expo-calendar";
import { Customer, Job } from "@/src/types";
import { PhoneCalendar } from "@/src/types/calendar";

export function calendarNeedsDevelopmentBuild() {
  return Constants.appOwnership === "expo";
}

export async function requestCalendarAccess() {
  const permission = await Calendar.requestCalendarPermissionsAsync();
  return permission.status === "granted";
}

export async function loadCalendars(): Promise<PhoneCalendar[]> {
  if (calendarNeedsDevelopmentBuild()) throw new Error("development_build_required");
  const granted = await requestCalendarAccess();
  if (!granted) throw new Error("permission_denied");
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  return calendars.map((calendar) => ({
    id: calendar.id,
    title: calendar.title,
    allowsModifications: calendar.allowsModifications
  }));
}

export async function getOrCreatePocketCalendar() {
  if (calendarNeedsDevelopmentBuild()) throw new Error("development_build_required");
  const granted = await requestCalendarAccess();
  if (!granted) throw new Error("permission_denied");
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const existing = calendars.find((calendar) => calendar.title === "Pine X Pocket OS" && calendar.allowsModifications);
  if (existing) return { id: existing.id, title: existing.title };
  const source = calendars.find((calendar) => calendar.source)?.source;
  const id = await Calendar.createCalendarAsync({
    title: "Pine X Pocket OS",
    color: "#0F2D22",
    entityType: Calendar.EntityTypes.EVENT,
    source,
    name: "Pine X Pocket OS",
    ownerAccount: "Pine X Pocket OS",
    accessLevel: Calendar.CalendarAccessLevel.OWNER
  });
  return { id, title: "Pine X Pocket OS" };
}

function eventDates(job: Job) {
  const startDate = new Date(job.scheduledAt ?? job.dueDate);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
  return { startDate, endDate };
}

export async function addJobToCalendar(input: { calendarId: string; job: Job; customer?: Customer }) {
  if (calendarNeedsDevelopmentBuild()) throw new Error("development_build_required");
  const granted = await requestCalendarAccess();
  if (!granted) throw new Error("permission_denied");
  const { job, customer } = input;
  const { startDate, endDate } = eventDates(job);
  return Calendar.createEventAsync(input.calendarId, {
    title: `Job: ${job.title} - ${customer?.name ?? job.customerName ?? "Customer"}`,
    startDate,
    endDate,
    location: job.notes?.includes("Address:") ? job.notes : customer?.address,
    notes: [
      `Customer: ${customer?.name ?? job.customerName ?? "Customer"}`,
      `Phone: ${customer?.phone ?? job.customerPhone ?? ""}`,
      `Job: ${job.description}`,
      `Pocket OS job id: ${job.id}`
    ].filter(Boolean).join("\n")
  });
}

export async function updateCalendarEvent(input: { eventId: string; job: Job; customer?: Customer }) {
  if (calendarNeedsDevelopmentBuild()) throw new Error("development_build_required");
  const granted = await requestCalendarAccess();
  if (!granted) throw new Error("permission_denied");
  const { startDate, endDate } = eventDates(input.job);
  await Calendar.updateEventAsync(input.eventId, {
    title: `Job: ${input.job.title} - ${input.customer?.name ?? input.job.customerName ?? "Customer"}`,
    startDate,
    endDate
  });
  return input.eventId;
}

export async function removeCalendarEvent(eventId: string) {
  if (calendarNeedsDevelopmentBuild()) throw new Error("development_build_required");
  const granted = await requestCalendarAccess();
  if (!granted) throw new Error("permission_denied");
  await Calendar.deleteEventAsync(eventId);
}
