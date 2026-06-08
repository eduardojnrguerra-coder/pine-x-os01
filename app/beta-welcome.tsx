import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";

export default function BetaWelcomeScreen() {
  const { updateBetaUser } = useApp();

  function startSetup() {
    updateBetaUser({ status: "active", joinedAt: new Date().toISOString(), lastActiveAt: new Date().toISOString() });
    trackSafeEvent("beta_joined", { screen: "beta_welcome" }).catch(() => undefined);
    router.replace("/(tabs)" as never);
  }

  return (
    <Screen>
      <Text tone="label">Closed Beta</Text>
      <Text tone="headline">Welcome to the Pocket OS Beta</Text>
      <Text tone="muted">You're one of the first businesses testing Pine X Pocket OS.</Text>

      <Card>
        <Text tone="title">Your goal is simple</Text>
        <Text>Add a customer, create a job, send a quote or invoice, and tell us where the app feels confusing.</Text>
        <Text tone="muted">This is not a public launch yet. You're testing an early version of Pine X Pocket OS.</Text>
        <Text tone="muted">Your feedback will help shape the app before public launch.</Text>
        <Button title="Start Setup" icon="arrow-forward-outline" onPress={startSetup} />
      </Card>
    </Screen>
  );
}
