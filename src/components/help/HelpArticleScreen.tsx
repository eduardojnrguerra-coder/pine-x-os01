import { StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { colors, spacing } from "@/src/theme";
import { HelpArticle } from "@/src/types/help";

type HelpArticleScreenProps = {
  article: HelpArticle;
  onBack: () => void;
};

export function HelpArticleScreen({ article, onBack }: HelpArticleScreenProps) {
  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={onBack} />
      <Text tone="label">Help & Guides</Text>
      <Text tone="headline">{article.title}</Text>
      <Text>{article.shortDescription}</Text>

      {article.whyItMatters ? (
        <Card>
          <Text tone="title">Why it matters</Text>
          <Text>{article.whyItMatters}</Text>
        </Card>
      ) : null}

      {article.steps?.length ? (
        <Card>
          <Text tone="title">Steps</Text>
          {article.steps.map((step, index) => (
            <View key={step} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      {article.example ? (
        <Card>
          <Text tone="title">Example</Text>
          <Text>{article.example}</Text>
        </Card>
      ) : null}

      {article.warning ? (
        <Card style={styles.warning}>
          <Text tone="title">Important</Text>
          <Text>{article.warning}</Text>
        </Card>
      ) : null}

      {article.tip ? (
        <Card>
          <Text tone="title">Tip</Text>
          <Text>{article.tip}</Text>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start"
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    textAlign: "center",
    lineHeight: 30,
    overflow: "hidden",
    color: colors.surface,
    fontWeight: "900",
    backgroundColor: colors.forest
  },
  stepText: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 23
  },
  warning: {
    borderColor: colors.gold,
    backgroundColor: "#FFFCF0"
  }
});
