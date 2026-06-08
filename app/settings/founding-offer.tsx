import { useEffect, useState } from "react";
import { Alert, StyleSheet, Switch, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { spacing } from "@/src/theme";

export default function FoundingOffer() {
  const { state, saveFoundingRequest } = useApp();
  const [form, setForm] = useState({
    name: state.profile.ownerName,
    businessName: state.profile.businessName,
    phone: state.profile.phone,
    email: state.profile.email,
    country: "South Africa",
    biggestAdminProblem: "",
    referralCode: ""
  });
  const [wantsSetupHelp, setWantsSetupHelp] = useState(false);

  useEffect(() => {
    trackSafeEvent("founding_100_viewed", { screen: "founding_offer", plan: state.currentPlan }).catch(() => undefined);
  }, [state.currentPlan]);

  function patch(value: Partial<typeof form>) {
    setForm((current) => ({ ...current, ...value }));
  }

  function submit() {
    saveFoundingRequest({
      ...form,
      businessType: state.profile.businessType,
      wantsSetupHelp,
      referralCode: form.referralCode.trim() || undefined
    });
    trackGrowthEvent("founding_100_joined", { screen: "founding_offer", entityType: "growth" }).catch(() => undefined);
    Alert.alert("Request saved", "Your Founding 100 request is saved. Pine X will contact you.", [
      { text: "OK", onPress: () => router.back() }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Founding 100</Text>
      <Text tone="headline">Join the Founding 100</Text>
      <Text tone="muted">Get Pro features for R99/month while subscribed and help shape Pine X Pocket OS before the public launch. Backend eligibility will enforce the first 100 businesses later.</Text>

      <Card>
        {["Pro features", "R99/month while subscribed", "Priority feedback", "Setup/import help", "Founding 100 badge", "Backend max-100 check prepared later"].map((item) => (
          <Text key={item}>- {item}</Text>
        ))}
      </Card>

      <Card>
        <Field label="Name" value={form.name} onChangeText={(name) => patch({ name })} />
        <Field label="Business name" value={form.businessName} onChangeText={(businessName) => patch({ businessName })} />
        <Field label="Phone" value={form.phone} keyboardType="phone-pad" onChangeText={(phone) => patch({ phone })} />
        <Field label="Email" value={form.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(email) => patch({ email })} />
        <Field label="Business type" value={state.profile.businessType ?? ""} editable={false} onChangeText={() => undefined} />
        <Field label="Country" value={form.country} onChangeText={(country) => patch({ country })} />
        <Field label="Biggest admin problem" value={form.biggestAdminProblem} multiline onChangeText={(biggestAdminProblem) => patch({ biggestAdminProblem })} />
        <View style={styles.toggle}>
          <View style={styles.grow}>
            <Text>Want setup/import help?</Text>
            <Text tone="muted">Pine X can help with import, invoice setup, services, automations, and AI setup.</Text>
          </View>
          <Switch value={wantsSetupHelp} onValueChange={setWantsSetupHelp} />
        </View>
        <Field label="Referral code optional" value={form.referralCode} autoCapitalize="characters" onChangeText={(referralCode) => patch({ referralCode })} />
        <Button title="Request Founding Access" icon="sparkles-outline" onPress={submit} disabled={!form.name.trim() || !form.phone.trim()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  grow: { flex: 1 }
});
