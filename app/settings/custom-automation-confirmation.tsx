import { Linking, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { buildMailtoUrl, buildWhatsAppUrl, pineXWhatsAppUrl } from "@/src/lib/customAutomationRequests";
import { useApp } from "@/src/state/AppContext";
import { colors } from "@/src/theme";

export default function CustomAutomationConfirmationScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state } = useApp();
  const request = (state.automationRequests ?? []).find((item) => item.id === id);

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back to Settings" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.replace("/(tabs)/settings" as never)} />
      </View>

      <Card style={styles.heroCard}>
        <Text tone="headline" style={styles.heroText}>Request received.</Text>
        <Text style={styles.heroText}>Pine X Systems will review your automation request and contact you with the best setup and pricing.</Text>
        <Text style={styles.heroSubtext}>Small automations start from R2,500 once-off. Custom integrations start from R5,000 once-off.</Text>
      </Card>

      {request ? (
        <Card>
          <Text tone="title">{request.title}</Text>
          <Text tone="muted">{request.description}</Text>
          <Text tone="muted">{request.estimatedPriceRange}</Text>
          <Text tone="muted">Status: {request.status}</Text>
        </Card>
      ) : null}

      <Button title="Contact by email" icon="mail-outline" onPress={() => Linking.openURL(buildMailtoUrl(request))} />
      {pineXWhatsAppUrl ? (
        <Button
          title="Contact by WhatsApp"
          icon="logo-whatsapp"
          variant="secondary"
          onPress={() => {
            const url = buildWhatsAppUrl(request);
            if (url) Linking.openURL(url);
          }}
        />
      ) : null}
      <Button title="Request another automation" icon="construct-outline" variant="ghost" onPress={() => router.replace("/settings/custom-automation-request" as never)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  heroCard: {
    backgroundColor: colors.forest,
    borderColor: colors.forest
  },
  heroText: {
    color: colors.surface
  },
  heroSubtext: {
    color: "#EEE8DD"
  }
});
