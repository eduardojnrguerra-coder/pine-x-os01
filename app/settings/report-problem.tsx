import { useState } from "react";
import { Alert, Image, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { logSafeError } from "@/src/lib/errors/errorLogger";
import { ProblemUrgency, saveSupportProblemReport } from "@/src/lib/support/supportReports";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

const urgencyOptions: ProblemUrgency[] = ["Small issue", "Blocking my work", "Payment/invoice problem", "Data problem", "Other"];

export default function ReportProblemScreen() {
  const params = useLocalSearchParams<{ screen?: string }>();
  const { state } = useApp();
  const [whatHappened, setWhatHappened] = useState("");
  const [screenName, setScreenName] = useState(params.screen ?? "");
  const [urgency, setUrgency] = useState<ProblemUrgency>("Small issue");
  const [canContact, setCanContact] = useState(true);
  const [contact, setContact] = useState(state.profile.email || state.profile.whatsapp || "");
  const [screenshotUri, setScreenshotUri] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function pickScreenshot() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Screenshot optional", "You can submit the report without a screenshot.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets.length) setScreenshotUri(result.assets[0].uri);
  }

  async function submit() {
    if (!whatHappened.trim()) {
      Alert.alert("Add what happened", "Write a short note so we know what to review.");
      return;
    }
    setSubmitting(true);
    try {
      await saveSupportProblemReport({
        userId: state.currentUser.id,
        businessId: state.businessId,
        whatHappened: whatHappened.trim().slice(0, 1000),
        screenName: screenName.trim().slice(0, 120),
        urgency,
        canContact,
        contact: canContact ? contact.trim().slice(0, 160) : "",
        screenshotPlaceholder: screenshotUri ? "screenshot_selected_local_uri" : undefined
      });
      Alert.alert("Thanks", "We’ve saved your report and will review it as soon as possible.", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (error) {
      await logSafeError(error, { screen: "report_problem", userAction: "submit" });
      Alert.alert("Could not save", "Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Support</Text>
      <Text tone="headline">Report a Problem</Text>
      <Text tone="muted">Tell us what happened. Do not include customer ID numbers, bank details, or private documents.</Text>

      <Card>
        <Field label="What happened?" value={whatHappened} multiline onChangeText={setWhatHappened} />
        <Field label="Which screen were you on?" value={screenName} onChangeText={setScreenName} />
        <Text tone="title">How urgent is it?</Text>
        <View style={styles.chips}>
          {urgencyOptions.map((item) => <OptionChip key={item} label={item} selected={urgency === item} onPress={() => setUrgency(item)} />)}
        </View>
        <Text tone="title">Can we contact you?</Text>
        <View style={styles.chips}>
          <OptionChip label="Yes" selected={canContact} onPress={() => setCanContact(true)} />
          <OptionChip label="No" selected={!canContact} onPress={() => setCanContact(false)} />
        </View>
        {canContact ? <Field label="Email / WhatsApp" value={contact} onChangeText={setContact} /> : null}
      </Card>

      <Card>
        <Text tone="title">Screenshot placeholder</Text>
        <Text tone="muted">Optional. Backend upload can be connected later.</Text>
        <Button title="Attach screenshot" icon="image-outline" variant="secondary" onPress={pickScreenshot} />
        {screenshotUri ? <Image source={{ uri: screenshotUri }} style={styles.preview} /> : null}
      </Card>

      <Button title="Submit report" icon="send-outline" loading={submitting} onPress={submit} />
      <Text tone="muted">Future endpoint: POST /support/report-problem</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  preview: {
    width: 120,
    height: 120,
    borderRadius: 8,
    backgroundColor: colors.soft
  }
});
