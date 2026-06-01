import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

export type NotificationSetupResult = {
  granted: boolean;
  pushToken?: string;
  error?: string;
};

type NotificationAccessOptions = {
  includePushToken?: boolean;
  timeoutMs?: number;
};

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => {
      setTimeout(() => resolve(fallback), timeoutMs);
    })
  ]);
}

export async function requestNotificationAccess(options: NotificationAccessOptions = {}): Promise<NotificationSetupResult> {
  const { includePushToken = false, timeoutMs = 5000 } = options;
  return withTimeout(requestNotificationAccessInner(includePushToken), timeoutMs, {
    granted: false,
    error: "Notification setup timed out"
  });
}

async function requestNotificationAccessInner(includePushToken: boolean): Promise<NotificationSetupResult> {
  try {
    const existing = await Notifications.getPermissionsAsync();
    const finalStatus =
      existing.status === "granted" ? existing.status : (await Notifications.requestPermissionsAsync()).status;

    if (finalStatus !== "granted") {
      return { granted: false };
    }

    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!includePushToken || !Device.isDevice || !projectId) {
      return { granted: true };
    }

    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return { granted: true, pushToken: token.data };
  } catch (error) {
    console.warn("Notification setup failed", error);
    return { granted: false, error: error instanceof Error ? error.message : "Notification setup failed" };
  }
}

export async function scheduleLocalNotificationDemo() {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Pine X Pocket OS reminder",
      body: "Demo reminder: follow up one customer and check unpaid invoices.",
      data: { type: "daily_business_summary" }
    },
    trigger: { seconds: 10 } as Notifications.NotificationTriggerInput
  });
}

export async function scheduleBusinessReminder(type: string, title: string, body: string, seconds = 60) {
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data: { type } },
    trigger: { seconds } as Notifications.NotificationTriggerInput
  });
}
