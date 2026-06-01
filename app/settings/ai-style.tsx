import { router } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";
import { AssistantBusinessTone, AssistantLanguage, AssistantMessageStyle, AssistantResponseStyle } from "@/src/types/ai";

const responseStyles: AssistantResponseStyle[] = ["short", "detailed"];
const languages: AssistantLanguage[] = ["English", "Afrikaans later"];
const businessTones: AssistantBusinessTone[] = ["friendly", "professional", "direct", "premium"];
const messageStyles: AssistantMessageStyle[] = ["polite", "warm", "sales-focused", "simple"];

export default function AIStyle() {
  const { state, updateAssistantStyle } = useApp();

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>
      <Text tone="label">AI Style</Text>
      <Text tone="headline">Assistant Personality</Text>
      <Text tone="muted">This is saved locally for the signed-in user and used when drafting messages.</Text>

      <StyleCard title="Response style">
        {responseStyles.map((style) => (
          <OptionChip key={style} label={label(style)} selected={state.assistantStyle.responseStyle === style} onPress={() => updateAssistantStyle({ responseStyle: style })} />
        ))}
      </StyleCard>

      <StyleCard title="Language">
        {languages.map((language) => (
          <OptionChip key={language} label={language} selected={state.assistantStyle.language === language} onPress={() => updateAssistantStyle({ language })} />
        ))}
      </StyleCard>

      <StyleCard title="Business tone">
        {businessTones.map((tone) => (
          <OptionChip key={tone} label={label(tone)} selected={state.assistantStyle.businessTone === tone} onPress={() => updateAssistantStyle({ businessTone: tone })} />
        ))}
      </StyleCard>

      <StyleCard title="Message style">
        {messageStyles.map((style) => (
          <OptionChip key={style} label={label(style)} selected={state.assistantStyle.messageStyle === style} onPress={() => updateAssistantStyle({ messageStyle: style })} />
        ))}
      </StyleCard>
    </Screen>
  );
}

function label(value: string) {
  return value.replace(/^\w/, (letter) => letter.toUpperCase());
}

function StyleCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <Text tone="title">{title}</Text>
      <View style={styles.chips}>{children}</View>
    </Card>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
