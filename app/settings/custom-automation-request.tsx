import { useMemo, useState } from "react";
import { Alert, Image, Linking, Pressable, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import {
  automationBudgetOptions,
  automationUrgencyOptions,
  buildMailtoUrl,
  buildWhatsAppUrl,
  pineXWhatsAppUrl,
  requestTitleFromMessage
} from "@/src/lib/customAutomationRequests";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { AutomationRequestBudgetRange, AutomationRequestUrgency } from "@/src/types/automationRequests";

export default function CustomAutomationRequestScreen() {
  const params = useLocalSearchParams<{ prefill?: string; locationInApp?: string }>();
  const { state, saveAutomationRequest } = useApp();
  const decodedPrefill = useMemo(() => decodeMaybe(params.prefill), [params.prefill]);
  const decodedLocation = useMemo(() => decodeMaybe(params.locationInApp) || "Pocket OS", [params.locationInApp]);
  const [businessName, setBusinessName] = useState(state.profile.businessName || "");
  const [contactName, setContactName] = useState(state.profile.ownerName || state.currentUser.displayName || "");
  const [email, setEmail] = useState(state.profile.email || "");
  const [whatsapp, setWhatsapp] = useState(state.profile.whatsapp || state.profile.phone || "");
  const [title, setTitle] = useState(requestTitleFromMessage(decodedPrefill));
  const [description, setDescription] = useState(decodedPrefill);
  const [locationInApp, setLocationInApp] = useState(decodedLocation);
  const [currentProcess, setCurrentProcess] = useState("");
  const [frequency, setFrequency] = useState("");
  const [urgency, setUrgency] = useState<AutomationRequestUrgency>("Just exploring");
  const [budgetRange, setBudgetRange] = useState<AutomationRequestBudgetRange>("Not sure yet");
  const [attachmentUris, setAttachmentUris] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function addAttachment() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Gallery not allowed", "You can still submit the request without an attachment.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8
    });
    if (result.canceled || !result.assets.length) return;
    setAttachmentUris((current) => [...current, result.assets[0].uri]);
  }

  function estimatedPriceRangeForBudget(value: AutomationRequestBudgetRange) {
    if (value === "R2,500 - R5,000") return "Quick Automation from R2,500 once-off";
    if (value === "R5,000 - R10,000") return "Custom Integration from R5,000 once-off";
    if (value === "R10,000+") return "Full Custom System from R10,000+";
    return "Quoted after Pine X Systems reviews the workflow";
  }

  function submit() {
    if (!businessName.trim() || !contactName.trim() || !description.trim()) {
      Alert.alert("Finish the request", "Add the business name, contact name, and what you want automated.");
      return;
    }
    setSubmitting(true);
    try {
      const id = saveAutomationRequest({
        businessName: businessName.trim(),
        contactName: contactName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        title: title.trim() || requestTitleFromMessage(description),
        description: description.trim(),
        locationInApp: locationInApp.trim() || "Pocket OS",
        currentProcess: currentProcess.trim(),
        frequency: frequency.trim(),
        urgency,
        budgetRange,
        attachmentUris,
        estimatedPriceRange: estimatedPriceRangeForBudget(budgetRange),
        status: "submitted"
      });
      trackGrowthEvent("automation_request_submitted", {
        screen: "custom_automation_request",
        entityType: "automation",
        source: locationInApp.trim() || "Pocket OS"
      }).catch(() => undefined);
      router.replace(`/settings/custom-automation-confirmation?id=${id}` as never);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>

      <Text tone="label">Pine X Systems</Text>
      <Text tone="headline">Request a Quick Automation</Text>
      <Text tone="muted">Tell us what should happen, where it should happen, and how you do it today.</Text>

      <Card style={styles.heroCard}>
        <Text tone="title" style={styles.heroText}>Pocket OS runs your day. Pine X Systems runs your business.</Text>
        <Text style={styles.heroSubtext}>Small automations start from R2,500 once-off. Custom integrations start from R5,000 once-off.</Text>
      </Card>

      <Card>
        <Field label="Business name" value={businessName} onChangeText={setBusinessName} />
        <Field label="Contact name" value={contactName} onChangeText={setContactName} />
        <Field label="Email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <Field label="WhatsApp number" value={whatsapp} keyboardType="phone-pad" onChangeText={setWhatsapp} />
        <Field label="Request title" value={title} onChangeText={setTitle} />
        <Field label="What do you want automated?" value={description} multiline onChangeText={setDescription} style={styles.textArea} />
        <Field label="Where should this happen in Pocket OS?" value={locationInApp} onChangeText={setLocationInApp} />
        <Field label="How are you doing it now?" value={currentProcess} multiline onChangeText={setCurrentProcess} style={styles.textArea} />
        <Field label="How often does this happen?" value={frequency} onChangeText={setFrequency} placeholder="Every day, weekly, every 3 months..." />
      </Card>

      <Card>
        <Text tone="title">Urgency</Text>
        <View style={styles.chips}>
          {automationUrgencyOptions.map((item) => (
            <OptionChip key={item} label={item} selected={urgency === item} onPress={() => setUrgency(item)} />
          ))}
        </View>
        <Text tone="title">Budget range</Text>
        <View style={styles.chips}>
          {automationBudgetOptions.map((item) => (
            <OptionChip key={item} label={item} selected={budgetRange === item} onPress={() => setBudgetRange(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <Text tone="title">Attach file / screenshot / example</Text>
        <Text tone="muted">Optional. Add a screenshot or example if it helps explain the workflow.</Text>
        <Button title="Attach screenshot or example" icon="image-outline" variant="secondary" onPress={addAttachment} />
        {attachmentUris.length ? (
          <View style={styles.attachmentGrid}>
            {attachmentUris.map((uri) => (
              <Pressable key={uri} onPress={() => Linking.openURL(uri)} style={styles.attachmentCard}>
                <Image source={{ uri }} style={styles.attachmentImage} />
                <Text tone="muted">Attached</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </Card>

      <Button title="Submit request" icon="send-outline" onPress={submit} loading={submitting} />
      <Button title="Email Pine X Systems" icon="mail-outline" variant="secondary" onPress={() => Linking.openURL(buildMailtoUrl({
        businessName,
        contactName,
        description,
        locationInApp,
        currentProcess,
        budgetRange,
        urgency
      }))} />
      {pineXWhatsAppUrl ? (
        <Button
          title="WhatsApp Pine X Systems"
          icon="logo-whatsapp"
          variant="ghost"
          onPress={() => {
            const url = buildWhatsAppUrl({ businessName, contactName, description, locationInApp, currentProcess, budgetRange, urgency });
            if (url) Linking.openURL(url);
          }}
        />
      ) : null}
    </Screen>
  );
}

function decodeMaybe(value?: string | string[]) {
  if (!value) return "";
  const source = Array.isArray(value) ? value[0] : value;
  try {
    return decodeURIComponent(source);
  } catch {
    return source;
  }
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
  },
  textArea: {
    minHeight: 112,
    paddingTop: spacing.md,
    textAlignVertical: "top"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  attachmentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  attachmentCard: {
    width: 104,
    gap: spacing.xs
  },
  attachmentImage: {
    width: 104,
    height: 104,
    borderRadius: 8,
    backgroundColor: colors.soft
  }
});
