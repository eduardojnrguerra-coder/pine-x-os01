import { router } from "expo-router";
import { Pressable, Share, StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { bookingRequestShareMessage, mergePublicProfileWithBusinessProfile } from "@/src/lib/growth/publicBusinessProfile";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { spacing } from "@/src/theme";

export default function Customers() {
  const { state, saveShareEvent } = useApp();
  const publicProfile = mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId);

  function sendBookingLink() {
    Share.share({ message: bookingRequestShareMessage(publicProfile) }).catch(() => undefined);
    saveShareEvent({ type: "booking_link", target: publicProfile.slug, channel: "share_sheet" });
    trackGrowthEvent("business_card_shared", { screen: "customers", source: "booking_link", plan: state.currentPlan }).catch(() => undefined);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text tone="label">Customers</Text>
          <Text tone="headline">People who pay you</Text>
        </View>
        <Button title="Add customer" icon="person-add-outline" onPress={() => router.push("/customers/add")} />
      </View>
      <Button title="Send booking/request link" icon="chatbubble-ellipses-outline" variant="secondary" onPress={sendBookingLink} />

      <PineXAutomationPrompt
        title="Automate customer check-ins"
        copy="Pine X Systems can build recurring customer check-ins, service reminders, and WhatsApp follow-ups around your customer list."
        locationInApp="Customers"
        prefill="Need automated customer check-ins and service reminders."
        compact
      />

      {state.customers.map((customer) => (
        <Pressable key={customer.id} onPress={() => router.push(`/customers/${customer.id}`)}>
          <Card>
            <Text tone="title">{customer.name}</Text>
            <Text>{customer.phone}</Text>
            <Text tone="muted">{customer.address}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.md
  }
});
