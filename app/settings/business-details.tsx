import { router } from "expo-router";
import { Alert, StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { HelpLink } from "@/src/components/help/HelpLink";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { deleteBusinessLogo, processBusinessLogo, selectBusinessLogo } from "@/src/lib/images/logoProcessor";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { useState } from "react";

export default function BusinessDetailsSetup() {
  const { state, updateBusinessProfile, updateSetupTask, setPendingBusinessLogo, removeBusinessLogoRecord } = useApp();
  const [processingLogo, setProcessingLogo] = useState(false);

  function save() {
    updateSetupTask("business_details", "complete");
    updateSetupTask("invoice_setup", state.profile.bankingDetails || state.profile.vatRegistered ? "complete" : "started");
    router.back();
  }

  async function pickLogo(source: "library" | "files" | "camera") {
    setProcessingLogo(true);
    try {
      const selected = await selectBusinessLogo(source);
      if (!selected) return;
      const logo = await processBusinessLogo(selected, { userId: state.currentUser.id, businessId: state.businessId });
      if (logo.processingStatus === "failed") {
        Alert.alert("Logo not ready", logo.processingError || "We could not prepare this file. Please choose a PNG, JPG or WebP image.");
        return;
      }
      setPendingBusinessLogo(logo);
      router.push("/settings/business-logo-preview" as never);
    } finally {
      setProcessingLogo(false);
    }
  }

  function chooseLogo() {
    Alert.alert("Add your business logo", "Pocket OS will automatically resize it for the app, quotes and invoices. Your original image will be kept safely.", [
      { text: "Photo Library", onPress: () => pickLogo("library") },
      { text: "Files", onPress: () => pickLogo("files") },
      { text: "Take Photo", onPress: () => pickLogo("camera") },
      { text: "Cancel", style: "cancel" }
    ]);
  }

  function removeLogo() {
    Alert.alert("Remove your business logo?", "This will remove it from Pocket OS, quotes, invoices and customer pages. Your other business data will not be affected.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove logo",
        style: "destructive",
        onPress: () => {
          deleteBusinessLogo(state.profile.businessLogo).catch(() => undefined);
          removeBusinessLogoRecord();
          trackSafeEvent("business_logo_removed", { screen: "business_details" }).catch(() => undefined);
        }
      }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Setup Centre</Text>
      <Text tone="headline">Business Details</Text>
      <Text tone="muted">These details make jobs, quotes, invoices, and messages faster.</Text>

      <Card>
        <View style={styles.helpRow}>
          <Text tone="title">Business Logo</Text>
          <HelpIcon articleId="business_logo" />
        </View>
        <Text tone="muted">Use the clearest PNG, JPG or WebP logo you have. Pocket OS will resize it for the app, quotes, invoices and customer pages.</Text>
        <View style={styles.logoRow}>
          <BusinessLogo logo={state.profile.businessLogo} businessName={state.profile.businessName} variant="square" size={86} background="light" />
          <View style={styles.grow}>
            <Text>{state.profile.businessLogo ? "Logo ready" : "No logo added yet"}</Text>
            <Text tone="muted">{state.profile.businessLogo ? "You can replace, adjust, regenerate or remove it." : "Add a logo when you are ready. It is optional."}</Text>
          </View>
        </View>
        <Button title={state.profile.businessLogo ? "Replace logo" : "Add Business Logo"} icon="image-outline" onPress={chooseLogo} loading={processingLogo} />
        {state.profile.businessLogo ? (
          <>
            <Button title="View / Adjust Logo" icon="options-outline" variant="secondary" onPress={() => {
              setPendingBusinessLogo(state.profile.businessLogo);
              router.push("/settings/business-logo-preview" as never);
            }} />
            <Button title="Remove Logo" icon="trash-outline" variant="danger" onPress={removeLogo} />
          </>
        ) : null}
      </Card>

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
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  grow: {
    flex: 1
  }
});
