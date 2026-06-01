import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { FeedbackType } from "@/src/types/feedback";

const types: Array<{ id: FeedbackType; label: string }> = [
  { id: "bug", label: "Bug" },
  { id: "confusing_screen", label: "Confusing screen" },
  { id: "missing_feature", label: "Missing feature" },
  { id: "pricing_feedback", label: "Pricing feedback" },
  { id: "ai_response_issue", label: "AI response issue" },
  { id: "import_issue", label: "Import issue" },
  { id: "other", label: "Other" }
];

export default function BetaFeedbackScreen() {
  const { state, saveBetaFeedback } = useApp();
  const [type, setType] = useState<FeedbackType>("bug");
  const [rating, setRating] = useState(5);
  const [whatHappened, setWhatHappened] = useState("");
  const [expected, setExpected] = useState("");
  const [screenName, setScreenName] = useState("Settings");

  function submit() {
    saveBetaFeedback({
      type,
      rating,
      whatHappened,
      expected,
      screenName,
      appVersion: "beta-local",
      userPlan: state.currentPlan,
      businessType: state.profile.businessType
    });
    Alert.alert("Feedback saved", "Thank you. Your beta feedback is saved locally for Pine X review.", [{ text: "OK", onPress: () => router.back() }]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Beta Feedback</Text>
      <Text tone="headline">Send Beta Feedback</Text>
      <Text tone="muted">Tell us what broke, felt confusing, or would make Pocket OS more useful.</Text>
      <Card>
        <Text tone="title">Type</Text>
        <View style={styles.chips}>
          {types.map((item) => <OptionChip key={item.id} label={item.label} selected={type === item.id} onPress={() => setType(item.id)} />)}
        </View>
        <Text tone="title">Rating</Text>
        <View style={styles.chips}>
          {[1, 2, 3, 4, 5].map((item) => <OptionChip key={item} label={String(item)} selected={rating === item} onPress={() => setRating(item)} />)}
        </View>
        <Field label="What happened" value={whatHappened} multiline onChangeText={setWhatHappened} />
        <Field label="What did you expect?" value={expected} multiline onChangeText={setExpected} />
        <Field label="Screen name" value={screenName} onChangeText={setScreenName} />
        <Button title="Save feedback" icon="send-outline" onPress={submit} disabled={!whatHappened.trim()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }
});
