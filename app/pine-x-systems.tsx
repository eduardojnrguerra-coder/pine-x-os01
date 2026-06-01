import { Alert, Linking, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { colors, spacing } from "@/src/theme";
import { useEffect, useState } from "react";
import { trackEvent } from "@/src/lib/analytics/analytics";

const services = [
  ["Full Business Operating System", "When spreadsheets and phone apps are no longer enough: custom dashboards, CRM, jobs, staff, invoices, reports, and automations built around your business."],
  ["Tax & Compliance Management", "For teams with obligations to track: tax deadlines, compliance tasks, document requests, accountant workflows, and business obligations in one system."],
  ["WhatsApp Automations", "For businesses that live in WhatsApp: automate booking confirmations, job updates, quote follow-ups, invoice reminders, and review requests."],
  ["Staff & Technician Management", "For field teams: assign jobs, track staff progress, manage technician schedules, and monitor work performance."],
  ["Stock & Supplier Management", "For stock-heavy work: track parts, materials, supplier orders, purchase costs, and job profitability."],
  ["Customer Portal", "For growing service businesses: let customers view quotes, job status, invoices, updates, and documents."],
  ["AI Business Assistant", "For admin-heavy teams: add AI tools for customer replies, job summaries, reports, and follow-ups."]
];

export default function PineXSystems() {
  const [form, setForm] = useState({ name: "", businessName: "", phone: "", email: "", need: "" });

  useEffect(() => {
    trackEvent("pine_x_systems_opened", { screen: "pine_x_systems" }).catch(() => undefined);
  }, []);

  function patch(value: Partial<typeof form>) {
    setForm((current) => ({ ...current, ...value }));
  }

  function submit() {
    if (!form.name.trim() || !form.businessName.trim() || !form.phone.trim()) {
      Alert.alert("Add a few details", "Please add your name, business name, and phone number before submitting.");
      return;
    }
    trackEvent("pine_x_systems_lead_submitted", { screen: "pine_x_systems" }).catch(() => undefined);
    Alert.alert("Lead captured placeholder", "This form is ready to connect to Supabase, email, CRM, or a Pine X Systems intake workflow.");
  }

  return (
    <Screen>
      <Text tone="label">Grow With Pine X Systems</Text>
      <Text tone="headline">Pocket OS runs your day.</Text>
      <Text tone="muted">
        Pine X Systems runs your business. Custom systems are for bigger teams that need dashboards, staff tools, stock, compliance, WhatsApp workflows, and customer portals.
      </Text>
      <Card style={styles.positioningCard}>
        <Text tone="title">Use Pocket OS until you outgrow it.</Text>
        <Text>When daily jobs turn into a full operation, Pine X Systems can build the operating system around how your company works.</Text>
      </Card>

      {services.map(([title, copy]) => (
        <Card key={title}>
          <View style={styles.serviceHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="layers-outline" size={18} color={colors.forest} />
            </View>
            <Text tone="title" style={styles.serviceTitle}>{title}</Text>
          </View>
          <Text>{copy}</Text>
          <Button
            title="Request Custom System"
            icon="construct-outline"
            variant="secondary"
            onPress={() => {
              patch({ need: title });
              Alert.alert("Added to lead form", `${title} has been added to the request form below.`);
            }}
          />
        </Card>
      ))}

      <Card style={styles.leadCard}>
        <Text tone="title" style={styles.lightText}>Request a custom system</Text>
        <Text style={styles.lightText}>Tell Pine X Systems what your business needs. A real intake workflow can route this to Supabase, email, CRM, or WhatsApp next.</Text>
        <Field testID="pineXSystems.nameInput" label="Name" value={form.name} onChangeText={(name) => patch({ name })} />
        <Field testID="pineXSystems.businessNameInput" label="Business name" value={form.businessName} onChangeText={(businessName) => patch({ businessName })} />
        <Field testID="pineXSystems.phoneInput" label="Phone" value={form.phone} keyboardType="phone-pad" onChangeText={(phone) => patch({ phone })} />
        <Field testID="pineXSystems.emailInput" label="Email" value={form.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(email) => patch({ email })} />
        <Field testID="pineXSystems.needInput" label="What system do you need?" value={form.need} multiline onChangeText={(need) => patch({ need })} />
        <Button title="Submit request" icon="send-outline" testID="pineXSystems.submitButton" variant="secondary" onPress={submit} />
        <Button title="Book Demo" icon="calendar-outline" variant="secondary" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com?subject=Book%20a%20custom%20system%20demo")} />
        <Button title="Visit Website" icon="globe-outline" variant="ghost" onPress={() => Linking.openURL("https://pinexsystems.com")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  serviceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.soft
  },
  serviceTitle: {
    flex: 1
  },
  leadCard: {
    backgroundColor: "#161A18",
    borderColor: "#161A18"
  },
  positioningCard: {
    borderColor: "#E9E1D2",
    backgroundColor: "#FFFCF7"
  },
  lightText: {
    color: colors.surface
  }
});
