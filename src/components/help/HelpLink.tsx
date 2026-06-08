import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { HelpTipSheet } from "@/src/components/help/HelpTipSheet";
import { Text } from "@/src/components/Text";
import { getHelpArticle } from "@/src/lib/help/helpArticles";
import { colors, spacing } from "@/src/theme";

type HelpLinkProps = {
  articleId: string;
  label?: string;
};

export function HelpLink({ articleId, label = "Need help finding this?" }: HelpLinkProps) {
  const [open, setOpen] = useState(false);
  const article = getHelpArticle(articleId);

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={10} style={styles.link} onPress={() => setOpen(true)}>
        <Text style={styles.text}>{label}</Text>
      </Pressable>
      <HelpTipSheet article={article} visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: spacing.xs
  },
  text: {
    color: colors.forest,
    fontSize: 15,
    fontWeight: "900"
  }
});
