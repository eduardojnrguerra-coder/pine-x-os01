import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { FeedbackType } from "@/src/types/feedback";

const quickTypes: Array<{ id: FeedbackType; label: string; prompt: string }> = [
  { id: "confusing_screen", label: "This is confusing", prompt: "Tell us what felt confusing." },
  { id: "bug", label: "Something is broken", prompt: "Tell us what broke." },
  { id: "missing_feature", label: "I need this feature", prompt: "Tell us what you need." },
  { id: "helped_me", label: "This helped me", prompt: "Tell us what helped." },
  { id: "would_pay", label: "I would pay for this", prompt: "Tell us why it is valuable." },
  { id: "would_not_use", label: "I would not use this", prompt: "Tell us what would stop you." }
];

const importanceOptions = ["Small suggestion", "Confusing", "Blocks my work", "Urgent problem"] as const;

export default function BetaFeedbackScreen() {
  const { state, saveBetaFeedback } = useApp();
  const params = useLocalSearchParams<{ screen?: string }>();
  const [type, setType] = useState<FeedbackType>("confusing_screen");
  const [whatTryingToDo, setWhatTryingToDo] = useState("");
  const [whatConfusedYou, setWhatConfusedYou] = useState("");
  const [screenName, setScreenName] = useState(params.screen ?? "Home");
  const [importance, setImportance] = useState<typeof importanceOptions[number]>("Confusing");
  const [canContact, setCanContact] = useState(true);
  const [contact, setContact] = useState(state.profile.whatsapp || state.profile.email || "");

  function selectQuickFeedback(item: typeof quickTypes[number]) {
    setType(item.id);
    if (!whatConfusedYou.trim()) {
      setWhatConfusedYou(item.prompt);
    }
  }

  function submit() {
    saveBetaFeedback({
      type,
      rating: importance === "Urgent problem" ? 1 : importance === "Blocks my work" ? 2 : importance === "Confusing" ? 3 : 5,
      whatHappened: whatConfusedYou,
      expected: "",
      whatTryingToDo,
      whatConfusedYou,
      screenName,
      importance,
      canContact,
      contact: canContact ? contact : "",
      appVersion: "beta-local",
      userPlan: state.currentPlan,
      businessType: state.profile.businessType
    });
    trackSafeEvent("feedback_submitted", { screen: "beta_feedback", status: type }).catch(() => undefined);
    Alert.alert("Thanks", "Your feedback helps us improve Pocket OS before launch.", [{ text: "OK", onPress: () => router.back() }]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Closed Beta</Text>
      <Text tone="headline">Send Feedback</Text>
      <Text tone="muted">Short and honest is perfect. Tell us what helped, broke, or felt confusing.</Text>

      <Card>
        <Text tone="title">Quick feedback</Text>
        <View style={styles.chips}>
          {quickTypes.map((item) => (
            <OptionChip key={item.id} label={item.label} selected={type === item.id} onPress={() => selectQuickFeedback(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <Field label="What were you trying to do?" value={whatTryingToDo} multiline onChangeText={setWhatTryingToDo} />
        <Field label="What went wrong or confused you?" value={whatConfusedYou} multiline onChangeText={setWhatConfusedYou} />
        <Field label="Which screen were you on?" value={screenName} onChangeText={setScreenName} />

        <Text tone="title">How important is this?</Text>
        <View style={styles.chips}>
          {importanceOptions.map((item) => (
            <OptionChip key={item} label={item} selected={importance === item} onPress={() => setImportance(item)} />
          ))}
        </View>

        <Text tone="title">Can we contact you?</Text>
        <View style={styles.chips}>
          <OptionChip label="Yes" selected={canContact} onPress={() => setCanContact(true)} />
          <OptionChip label="No" selected={!canContact} onPress={() => setCanContact(false)} />
        </View>
        {canContact ? <Field label="WhatsApp or email" value={contact} onChangeText={setContact} /> : null}
        <Card>
          <Text tone="title">Screenshot</Text>
          <Text tone="muted">Screenshot upload is a placeholder for beta. If needed, send it to Pine X Systems on WhatsApp or email.</Text>
        </Card>
        <Button title="Send Feedback" icon="send-outline" onPress={submit} disabled={!whatConfusedYou.trim()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }
});
