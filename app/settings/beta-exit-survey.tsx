import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

const helpedOptions = ["Yes", "A little", "No"] as const;
const usefulOptions = ["Jobs", "Customers", "Quotes", "Invoices", "Money Waiting", "AI", "WhatsApp sharing", "Other"] as const;
const yesMaybeNo = ["Yes", "Maybe", "No"] as const;

export default function BetaExitSurveyScreen() {
  const { saveBetaExitSurvey } = useApp();
  const [helpedManageWork, setHelpedManageWork] = useState<typeof helpedOptions[number]>("A little");
  const [mostUseful, setMostUseful] = useState<typeof usefulOptions[number]>("Jobs");
  const [confusingNotes, setConfusingNotes] = useState("");
  const [wouldPayR99, setWouldPayR99] = useState<typeof yesMaybeNo[number]>("Maybe");
  const [wouldRecommend, setWouldRecommend] = useState<typeof yesMaybeNo[number]>("Maybe");
  const [mustImprove, setMustImprove] = useState("");

  function submit() {
    saveBetaExitSurvey({ helpedManageWork, mostUseful, confusingNotes, wouldPayR99, wouldRecommend, mustImprove });
    trackSafeEvent("beta_checklist_completed", { screen: "beta_exit_survey", status: wouldPayR99 }).catch(() => undefined);
    Alert.alert("Survey saved", "Thanks. Your beta feedback helps shape Pocket OS before launch.", [
      { text: "Join Founding 100", onPress: () => router.replace("/settings/founding-offer" as never) },
      { text: "Back Home", onPress: () => router.replace("/(tabs)" as never) }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Closed Beta</Text>
      <Text tone="headline">Beta Exit Survey</Text>
      <Text tone="muted">A few quick answers so Pine X Systems knows what to improve before launch.</Text>

      <Card>
        <Text tone="title">Did Pocket OS help you manage your work better?</Text>
        <ChipRow options={helpedOptions} selected={helpedManageWork} onSelect={setHelpedManageWork} />

        <Text tone="title">What was most useful?</Text>
        <ChipRow options={usefulOptions} selected={mostUseful} onSelect={setMostUseful} />

        <Field label="What was confusing?" value={confusingNotes} multiline onChangeText={setConfusingNotes} />

        <Text tone="title">Would you pay R99/month for this?</Text>
        <ChipRow options={yesMaybeNo} selected={wouldPayR99} onSelect={setWouldPayR99} />

        <Text tone="title">Would you recommend this to another business owner?</Text>
        <ChipRow options={yesMaybeNo} selected={wouldRecommend} onSelect={setWouldRecommend} />

        <Field label="What must we improve before launch?" value={mustImprove} multiline onChangeText={setMustImprove} />
        <Button title="Send Survey" icon="checkmark-outline" onPress={submit} />
      </Card>

      <Card>
        <Text tone="title">Want to become a Founding 100 user?</Text>
        <Text tone="muted">Founding 100 users get Pro for R99/month while subscribed. No pressure. No fake limited numbers.</Text>
        <Button title="Join Founding 100" icon="ribbon-outline" variant="secondary" onPress={() => router.push("/settings/founding-offer" as never)} />
      </Card>
    </Screen>
  );
}

function ChipRow<T extends string>({ options, selected, onSelect }: { options: readonly T[]; selected: T; onSelect: (value: T) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((item) => (
        <OptionChip key={item} label={item} selected={selected === item} onPress={() => onSelect(item)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }
});
