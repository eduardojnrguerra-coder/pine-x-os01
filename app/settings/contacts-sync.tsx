import { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { contactDuplicate, loadPhoneContacts, saveCustomerToPhoneContact } from "@/src/lib/integrations/contacts";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { Customer } from "@/src/types";
import { PhoneContactPreview } from "@/src/types/contacts";

export default function ContactsSync() {
  const { state, addCustomer, updateCustomer, updateContactsSync, updateSetupTask } = useApp();
  const [contacts, setContacts] = useState<PhoneContactPreview[]>([]);
  const [clientSelection, setClientSelection] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [step, setStep] = useState<"intro" | "select" | "preview" | "clients">("intro");
  const [busy, setBusy] = useState(false);

  const filteredContacts = useMemo(() => contacts.filter((contact) =>
    `${contact.name} ${contact.phone} ${contact.email}`.toLowerCase().includes(search.toLowerCase())
  ), [contacts, search]);
  const selectedContacts = contacts.filter((contact) => contact.selected);
  const selectedClients = state.customers.filter((customer) => clientSelection[customer.id]);

  async function importFromContacts() {
    setBusy(true);
    try {
      const rows = await loadPhoneContacts(state.customers);
      setContacts(rows);
      updateContactsSync({ status: "connected", lastConnectedAt: new Date().toISOString() });
      updateSetupTask("connect_contacts", "complete");
      setStep("select");
    } catch {
      updateContactsSync({ status: "permission_denied" });
      Alert.alert("Contacts not connected", "Pocket OS only uses contacts when you choose to import or save clients.");
    } finally {
      setBusy(false);
    }
  }

  function toggleContact(id?: string) {
    setContacts((current) => current.map((contact) => contact.deviceContactId === id ? { ...contact, selected: !contact.selected } : contact));
  }

  function confirmImport() {
    let imported = 0;
    selectedContacts.forEach((contact) => {
      if (contact.duplicate) return;
      addCustomer({
        name: contact.name || "Unknown customer",
        phone: contact.phone,
        whatsapp: contact.phone,
        email: contact.email,
        address: "",
        notes: "Imported from phone contacts.",
        deviceContactId: contact.deviceContactId,
        contactSyncEnabled: true,
        contactSyncStatus: "synced",
        lastContactSyncAt: new Date().toISOString()
      });
      imported += 1;
    });
    updateSetupTask("contacts_import", imported ? "complete" : "started");
    Alert.alert("Contacts imported", `${imported} client${imported === 1 ? "" : "s"} imported. Duplicates were skipped for safety.`);
    router.back();
  }

  async function saveSelectedClients() {
    if (!selectedClients.length) {
      Alert.alert("Choose clients", "Select the clients you want to save to your phone contacts.");
      return;
    }
    setBusy(true);
    let synced = 0;
    try {
      for (const customer of selectedClients) {
        const id = await saveCustomerToPhoneContact(customer);
        updateCustomer(customer.id, {
          deviceContactId: id,
          contactSyncEnabled: true,
          contactSyncStatus: "synced",
          lastContactSyncAt: new Date().toISOString()
        });
        synced += 1;
      }
      updateContactsSync({ status: "connected", lastConnectedAt: new Date().toISOString() });
      Alert.alert("Saved to contacts", `${synced} client${synced === 1 ? "" : "s"} saved to your phone contacts.`);
    } catch {
      updateContactsSync({ status: "permission_denied" });
      Alert.alert("Could not save contacts", "Permission was denied or the phone contacts app was not available. Your clients are still saved in Pocket OS.");
    } finally {
      setBusy(false);
    }
  }

  function linkExisting(contact: PhoneContactPreview) {
    const existing = state.customers.find((customer) => contactDuplicate(contact, [customer]));
    if (!existing) return;
    updateCustomer(existing.id, {
      deviceContactId: contact.deviceContactId,
      contactSyncEnabled: true,
      contactSyncStatus: "synced",
      lastContactSyncAt: new Date().toISOString()
    });
    setContacts((current) => current.map((item) => item.deviceContactId === contact.deviceContactId ? { ...item, selected: false, duplicate: false } : item));
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Phone Contacts</Text>
      <Text tone="headline">Bring in clients from your phone.</Text>
      <Text tone="muted">We only use this when you choose to import or save clients.</Text>

      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text tone="title">Contacts status</Text>
            <Text tone="muted">Save new clients to phone contacts or import selected contacts as clients.</Text>
          </View>
          <Badge label={state.contactsSync.status === "connected" ? "Connected" : state.contactsSync.status === "permission_denied" ? "Permission denied" : "Not connected"} tone={state.contactsSync.status === "connected" ? "success" : "warning"} />
        </View>
        <Toggle label="Save new clients to phone contacts" value={state.contactsSync.saveNewClients} onValueChange={(saveNewClients) => updateContactsSync({ saveNewClients })} />
        <Toggle label="Keep linked contacts updated" value={state.contactsSync.keepLinkedContactsUpdated} onValueChange={(keepLinkedContactsUpdated) => updateContactsSync({ keepLinkedContactsUpdated })} />
        <Toggle label="Ask before saving each time" value={state.contactsSync.askBeforeSaving} onValueChange={(askBeforeSaving) => updateContactsSync({ askBeforeSaving })} />
      </Card>

      {step === "intro" ? (
        <>
          <Button title="Import from Contacts" icon="people-outline" loading={busy} onPress={importFromContacts} />
          <Button title="Save selected clients to phone contacts" icon="person-add-outline" variant="secondary" onPress={() => setStep("clients")} />
        </>
      ) : null}

      {step === "select" ? (
        <Card>
          <Text tone="title">Choose which contacts are customers.</Text>
          <Field label="Search" value={search} onChangeText={setSearch} />
          {filteredContacts.slice(0, 60).map((contact) => (
            <Pressable key={contact.deviceContactId ?? contact.name} style={[styles.pickRow, contact.selected && styles.selectedRow]} onPress={() => toggleContact(contact.deviceContactId)}>
              <View style={styles.grow}>
                <Text>{contact.name}</Text>
                <Text tone="muted">{contact.phone || contact.email}</Text>
              </View>
              <Badge label={contact.duplicate ? "May exist" : contact.selected ? "Selected" : "Choose"} tone={contact.duplicate ? "warning" : contact.selected ? "success" : "neutral"} />
              {contact.duplicate ? <Button title="Link" icon="link-outline" size="small" variant="secondary" onPress={() => linkExisting(contact)} /> : null}
            </Pressable>
          ))}
          <Button title="Preview selected" icon="eye-outline" onPress={() => setStep("preview")} disabled={!selectedContacts.length} />
        </Card>
      ) : null}

      {step === "preview" ? (
        <Card>
          <Text tone="title">Preview clients before importing.</Text>
          {selectedContacts.map((contact) => (
            <View key={contact.deviceContactId ?? contact.name} style={styles.previewRow}>
              <View style={styles.grow}>
                <Text>{contact.name}</Text>
                <Text tone="muted">{contact.phone || "No phone"} - {contact.email || "No email"}</Text>
              </View>
              <Badge label={contact.duplicate ? "Skip duplicate" : "Ready"} tone={contact.duplicate ? "warning" : "success"} />
            </View>
          ))}
          <Button title="Import selected clients" icon="checkmark-outline" variant="success" onPress={confirmImport} />
        </Card>
      ) : null}

      {step === "clients" ? (
        <Card>
          <Text tone="title">Save selected clients to phone contacts.</Text>
          {state.customers.map((customer) => (
            <Pressable key={customer.id} style={[styles.pickRow, clientSelection[customer.id] && styles.selectedRow]} onPress={() => setClientSelection((current) => ({ ...current, [customer.id]: !current[customer.id] }))}>
              <View style={styles.grow}>
                <Text>{customer.name}</Text>
                <Text tone="muted">{customer.phone || customer.email || "No phone/email"}</Text>
              </View>
              <Badge label={customer.deviceContactId ? "Linked" : clientSelection[customer.id] ? "Selected" : "Choose"} tone={customer.deviceContactId ? "success" : clientSelection[customer.id] ? "success" : "neutral"} />
            </Pressable>
          ))}
          <Button title="Preview and save selected" icon="person-add-outline" loading={busy} onPress={saveSelectedClients} />
        </Card>
      ) : null}
    </Screen>
  );
}

function Toggle({ label, value, onValueChange }: { label: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={styles.toggle}>
      <Text>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  grow: {
    flex: 1
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  pickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  selectedRow: {
    backgroundColor: "#F1F7F0"
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  }
});
