import { useState } from "react";
import { router } from "expo-router";
import { Alert, Switch, StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { saveCustomerToPhoneContact } from "@/src/lib/integrations/contacts";
import { canCreateCustomer } from "@/src/lib/billing/usageLimits";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function AddCustomer() {
  const { state, addCustomer, updateCustomer, setCurrentPlan } = useApp();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [saveToContacts, setSaveToContacts] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    notes: ""
  });

  function patch(value: Partial<typeof form>) {
    setForm((current) => ({ ...current, ...value }));
  }

  async function save() {
    const allowed = canCreateCustomer(state);
    if (!allowed.allowed) {
      setUpgradeOpen(true);
      Alert.alert("Upgrade when ready", allowed.reason);
      return;
    }
    const customerId = addCustomer({
      ...form,
      contactSyncEnabled: saveToContacts,
      contactSyncStatus: saveToContacts ? "needs_review" : "not_connected"
    });
    if (saveToContacts) {
      try {
        const deviceContactId = await saveCustomerToPhoneContact({ ...form, id: customerId, userId: state.currentUser.id, businessId: state.businessId });
        updateCustomer(customerId, {
          deviceContactId,
          contactSyncStatus: "synced",
          lastContactSyncAt: new Date().toISOString()
        });
        Alert.alert("Saved to phone contacts", `${form.name || "Customer"} was saved to your phone contacts.`);
      } catch {
        updateCustomer(customerId, { contactSyncStatus: "failed" });
        Alert.alert("Customer saved", "The customer is saved in Pocket OS. Phone Contacts permission was denied or unavailable.");
      }
    }
    router.back();
  }

  return (
    <Screen>
      <Text tone="label">Customers</Text>
      <Text tone="headline">Add customer</Text>
      <Card>
        <Field label="Name" value={form.name} onChangeText={(name) => patch({ name })} />
        <Field label="Phone" value={form.phone} keyboardType="phone-pad" onChangeText={(phone) => patch({ phone })} />
        <Field label="WhatsApp" value={form.whatsapp} keyboardType="phone-pad" onChangeText={(whatsapp) => patch({ whatsapp })} />
        <Field label="Email" value={form.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(email) => patch({ email })} />
        <Field label="Address" value={form.address} onChangeText={(address) => patch({ address })} />
        <Field label="Notes" value={form.notes} multiline onChangeText={(notes) => patch({ notes })} />
        <View style={styles.toggle}>
          <View style={styles.grow}>
            <Text>Save to phone contacts</Text>
            <Text tone="muted">{state.contactsSync.status === "connected" ? "Pocket OS will ask before saving." : "Connect Contacts to save clients to your phone."}</Text>
          </View>
          <Switch value={saveToContacts} onValueChange={setSaveToContacts} />
        </View>
        {state.contactsSync.status !== "connected" ? <Button title="Connect Contacts" icon="people-outline" variant="secondary" onPress={() => router.push("/settings/contacts-sync" as never)} /> : null}
        <Button title="Save customer" icon="checkmark-outline" onPress={save} />
      </Card>
      <UpgradeModal
        visible={upgradeOpen}
        requiredPlan="starter"
        title="Free includes 5 customers"
        message="Starter unlocks unlimited customers, unlimited jobs, quotes, invoices, payment tracking, and push reminders."
        onClose={() => setUpgradeOpen(false)}
        onStartTrial={() => {
          setCurrentPlan("pro");
          setUpgradeOpen(false);
        }}
        onUnlockPlan={() => {
          setCurrentPlan("starter");
          setUpgradeOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  }
});
