import { Alert, Linking, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { messageDraftTemplates } from "@/src/lib/messageDrafts";
import { useApp } from "@/src/state/AppContext";
import { spacing } from "@/src/theme";

export default function MessageDrafts() {
  const { addAIMemory } = useApp();

  function saveNote(title: string, body: string) {
    addAIMemory({
      type: "ai_chat_summary",
      title,
      content: body,
      source: "message_draft_template",
      importance: 2,
      tags: ["message", "template"],
      isActive: true
    });
    Alert.alert("Saved", "Draft saved as a note.");
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Message Drafts</Text>
      <Text tone="headline">WhatsApp message drafts</Text>
      <Text tone="muted">Copy, open WhatsApp, or save as a note. Pocket OS never auto-sends messages.</Text>

      {messageDraftTemplates.map((template) => (
        <Card key={template.id}>
          <Text tone="title">{template.title}</Text>
          <Text>{template.body}</Text>
          <View style={styles.actions}>
            <Button title="Copy" icon="copy-outline" variant="secondary" size="normal" onPress={() => Alert.alert("Copy", template.body)} />
            <Button title="Open WhatsApp" icon="logo-whatsapp" variant="secondary" size="normal" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(template.body)}`)} />
            <Button title="Save as Note" icon="bookmark-outline" variant="secondary" size="normal" onPress={() => saveNote(template.title, template.body)} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: spacing.sm
  }
});
