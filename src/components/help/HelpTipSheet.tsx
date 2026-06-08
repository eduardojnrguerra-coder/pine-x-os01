import { Modal, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Text } from "@/src/components/Text";
import { colors, spacing } from "@/src/theme";
import { HelpArticle } from "@/src/types/help";

type HelpTipSheetProps = {
  article?: HelpArticle;
  visible: boolean;
  onClose: () => void;
  actionLabel?: string;
  onAction?: () => void;
};

export function HelpTipSheet({ article, visible, onClose, actionLabel, onAction }: HelpTipSheetProps) {
  if (!article) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} accessibilityRole="button" accessibilityLabel="Close help" onPress={onClose}>
        <Pressable style={styles.sheet} accessibilityRole="summary">
          <Card style={styles.card}>
            <Text tone="label">Help</Text>
            <Text tone="headline">{article.title}</Text>
            <Text>{article.shortDescription}</Text>
            {article.whyItMatters ? (
              <View style={styles.block}>
                <Text tone="title">Why it matters</Text>
                <Text>{article.whyItMatters}</Text>
              </View>
            ) : null}
            {article.steps?.length ? (
              <View style={styles.block}>
                <Text tone="title">Steps</Text>
                {article.steps.map((step, index) => (
                  <Text key={step}>{index + 1}. {step}</Text>
                ))}
              </View>
            ) : null}
            {article.example ? (
              <View style={styles.note}>
                <Text tone="title">Example</Text>
                <Text>{article.example}</Text>
              </View>
            ) : null}
            {article.warning ? (
              <View style={styles.warning}>
                <Text tone="title">Important</Text>
                <Text>{article.warning}</Text>
              </View>
            ) : null}
            {article.tip ? (
              <View style={styles.note}>
                <Text tone="title">Tip</Text>
                <Text>{article.tip}</Text>
              </View>
            ) : null}
            <View style={styles.actions}>
              {actionLabel && onAction ? <Button title={actionLabel} icon="arrow-forward-outline" variant="secondary" onPress={onAction} /> : null}
              <Button title="Open full guide" icon="book-outline" variant="secondary" onPress={() => {
                onClose();
                router.push(`/help/${article.id}` as never);
              }} />
              <Button title="Got it" icon="checkmark-outline" onPress={onClose} />
            </View>
          </Card>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.28)"
  },
  sheet: {
    maxHeight: "88%",
    padding: spacing.md
  },
  card: {
    gap: spacing.md,
    borderRadius: 18
  },
  block: {
    gap: spacing.sm
  },
  note: {
    gap: spacing.xs,
    borderRadius: 10,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  warning: {
    gap: spacing.xs,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: spacing.md,
    backgroundColor: "#FFFCF0"
  },
  actions: {
    gap: spacing.sm
  }
});
