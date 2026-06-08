import { useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HelpTipSheet } from "@/src/components/help/HelpTipSheet";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { getHelpArticle } from "@/src/lib/help/helpArticles";
import { colors } from "@/src/theme";

type HelpIconProps = {
  articleId: string;
  accessibilityLabel?: string;
};

export function HelpIcon({ articleId, accessibilityLabel }: HelpIconProps) {
  const [open, setOpen] = useState(false);
  const article = getHelpArticle(articleId);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? `Help: ${article?.title ?? articleId}`}
        hitSlop={12}
        style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
        onPress={() => {
          trackSafeEvent("help_tip_opened", { screen: "help_tip", source: articleId }).catch(() => undefined);
          setOpen(true);
        }}
      >
        <Ionicons name="help-circle-outline" size={23} color={colors.forest} />
      </Pressable>
      <HelpTipSheet article={article} visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  icon: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22
  },
  pressed: {
    backgroundColor: colors.soft
  }
});
