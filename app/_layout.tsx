import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppErrorBoundary } from "@/src/components/errors/AppErrorBoundary";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { AppProvider } from "@/src/state/AppContext";
import { colors } from "@/src/theme";

export default function RootLayout() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </AppErrorBoundary>
  );
}

function AppShell() {
  useEffect(() => {
    trackEvent("app_opened", { screen: "root" }).catch(() => undefined);
  }, []);

  return (
    <>
      <StatusBar style="dark" backgroundColor={colors.background} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background }
        }}
      />
    </>
  );
}
