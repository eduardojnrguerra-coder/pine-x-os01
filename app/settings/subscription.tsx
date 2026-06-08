import { router } from "expo-router";
import { useEffect } from "react";
import { Button } from "@/src/components/Button";
import { PricingScreen } from "@/src/components/billing/PricingScreen";
import { Screen } from "@/src/components/Screen";
import { trackSafeEvent } from "@/src/lib/analytics/track";

export default function SubscriptionScreen() {
  useEffect(() => {
    trackSafeEvent("pricing_screen_viewed", { screen: "plan_billing" }).catch(() => undefined);
  }, []);
  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <PricingScreen />
    </Screen>
  );
}
