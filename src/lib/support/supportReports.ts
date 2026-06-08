import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const SUPPORT_REPORTS_KEY = "pine-x-pocket-os-support-reports";

export type ProblemUrgency = "Small issue" | "Blocking my work" | "Payment/invoice problem" | "Data problem" | "Other";

export type SupportProblemReport = {
  id: string;
  userId?: string;
  businessId?: string;
  whatHappened: string;
  screenName: string;
  urgency: ProblemUrgency;
  canContact: boolean;
  contact: string;
  screenshotPlaceholder?: string;
  status: "saved_locally" | "submitted";
  futureEndpoint: "POST /support/report-problem";
  createdAt: string;
  appVersion: string;
  syncStatus?: "local_only" | "pending" | "syncing" | "synced" | "failed";
  lastSyncedAt?: string;
  localUpdatedAt?: string;
};

async function readReports() {
  try {
    const stored = await AsyncStorage.getItem(SUPPORT_REPORTS_KEY);
    return stored ? JSON.parse(stored) as SupportProblemReport[] : [];
  } catch {
    return [];
  }
}

export async function saveSupportProblemReport(input: Omit<SupportProblemReport, "id" | "status" | "futureEndpoint" | "createdAt" | "appVersion">) {
  const report: SupportProblemReport = {
    ...input,
    id: `support-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: "saved_locally",
    futureEndpoint: "POST /support/report-problem",
    createdAt: new Date().toISOString(),
    appVersion: Constants.expoConfig?.version ?? "unknown",
    syncStatus: input.userId ? "pending" : "local_only",
    localUpdatedAt: new Date().toISOString()
  };
  const reports = await readReports();
  await AsyncStorage.setItem(SUPPORT_REPORTS_KEY, JSON.stringify([report, ...reports].slice(0, 50)));
  return report;
}

export async function getSupportProblemReports(limit = 20) {
  const reports = await readReports();
  return reports.slice(0, limit);
}
