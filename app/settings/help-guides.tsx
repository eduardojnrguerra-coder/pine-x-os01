import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { helpArticles } from "@/src/lib/help/helpArticles";
import { colors, spacing } from "@/src/theme";

export default function HelpGuidesScreen() {
  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Settings</Text>
      <Text tone="headline">Help & Guides</Text>
      <Text tone="muted">Short guides for the parts of Pocket OS that may be unfamiliar.</Text>

      <Card>
        {helpArticles.map((article) => (
          <Pressable
            key={article.id}
            accessibilityRole="button"
            accessibilityLabel={`Open guide: ${article.title}`}
            style={styles.articleRow}
            onPress={() => router.push(`/help/${article.id}` as never)}
          >
            <View style={styles.grow}>
              <Text tone="title">{article.title}</Text>
              <Text tone="muted">{article.shortDescription}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  articleRow: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.md
  },
  grow: {
    flex: 1
  },
  arrow: {
    color: colors.forest,
    fontSize: 30,
    fontWeight: "900"
  }
});
