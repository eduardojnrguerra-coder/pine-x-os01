import { router } from "expo-router";
import { StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { HelpLink } from "@/src/components/help/HelpLink";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function BusinessDetailsSetup() {
  const { state, updateBusinessProfile, updateSetupTask } = useApp();

  function save() {
    updateSetupTask("business_details", "complete");
    updateSetupTask("invoice_setup", state.profile.bankingDetails || state.profile.vatRegistered ? "complete" : "started");
    router.back();
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Setup Centre</Text>
      <Text tone="headline">Business Details</Text>
      <Text tone="muted">These details make jobs, quotes, invoices, and messages faster.</Text>

      <Card>
        <View style={styles.helpRow}>
          <Text tone="title">Business profile</Text>
          <HelpIcon articleId="public_business_profile" />
        </View>
        <Field label="Business name" value={state.profile.businessName} onChangeText={(businessName) => updateBusinessProfile({ businessName })} />
        <Field label="Owner name" value={state.profile.ownerName} onChangeText={(ownerName) => updateBusinessProfile({ ownerName })} />
        <Field label="Phone" value={state.profile.phone} keyboardType="phone-pad" onChangeText={(phone) => updateBusinessProfile({ phone, whatsapp: phone })} />
        <HelpLink articleId="whatsapp_number" label="Which WhatsApp number should I use?" />
        <Field label="Email" value={state.profile.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(email) => updateBusinessProfile({ email })} />
        <Field label="Service area" value={state.profile.serviceArea} onChangeText={(serviceArea) => updateBusinessProfile({ serviceArea })} />
      </Card>

      <Card>
        <View style={styles.helpRow}>
          <Text tone="title">Invoice setup</Text>
          <HelpIcon articleId="vat_tax_invoice" />
        </View>
        <View style={styles.toggle}>
          <Text>VAT registered</Text>
          <Switch value={Boolean(state.profile.vatRegistered)} onValueChange={(vatRegistered) => updateBusinessProfile({ vatRegistered })} />
        </View>
        <Field label="VAT number" value={state.profile.vatNumber ?? ""} onChangeText={(vatNumber) => updateBusinessProfile({ vatNumber })} />
        <HelpLink articleId="invoice_terms" label="What are invoice terms?" />
        <Field label="Banking/payment terms" value={state.profile.bankingDetails ?? ""} multiline onChangeText={(bankingDetails) => updateBusinessProfile({ bankingDetails })} />
        <Field label="Payment link" value={state.profile.paymentLink ?? ""} autoCapitalize="none" onChangeText={(paymentLink) => updateBusinessProfile({ paymentLink })} />
      </Card>

      <Button title="Save setup" icon="checkmark-outline" variant="success" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  helpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  }
});
