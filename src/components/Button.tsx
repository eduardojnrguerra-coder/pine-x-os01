import { Ionicons } from "@expo/vector-icons";
import { GestureResponderEvent, Pressable, StyleSheet, ViewStyle } from "react-native";
import { colors, spacing } from "@/src/theme";
import { Text } from "@/src/components/Text";

type ButtonProps = {
  title: string;
  onPress: (event?: GestureResponderEvent) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: "primary" | "secondary" | "subtle" | "ghost" | "danger" | "success";
  size?: "large" | "normal" | "small";
  style?: ViewStyle;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

export function Button({ title, onPress, icon, variant = "primary", size = "large", style, disabled = false, loading = false, testID }: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityState={{ disabled: inactive }}
      testID={testID}
      disabled={inactive}
      onPress={(event) => {
        event.stopPropagation();
        onPress(event);
      }}
      style={({ pressed }) => [styles.base, styles[size], styles[variant], pressed && styles.pressed, inactive && styles.disabled, style]}
    >
      {icon ? <Ionicons name={loading ? "hourglass-outline" : icon} size={size === "small" ? 16 : 19} color={variant === "primary" || variant === "danger" || variant === "success" ? colors.surface : colors.forest} style={styles.icon} /> : null}
      <Text
        numberOfLines={2}
        ellipsizeMode="tail"
        style={[styles.text, size === "small" && styles.smallText, variant === "primary" || variant === "danger" || variant === "success" ? styles.primaryText : styles.secondaryText]}
      >
        {loading ? "Saving..." : title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 8,
    maxWidth: "100%"
  },
  icon: {
    flexShrink: 0
  },
  large: {
    minHeight: 58,
    paddingVertical: 14
  },
  normal: {
    minHeight: 48,
    paddingVertical: 10
  },
  small: {
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm
  },
  primary: {
    backgroundColor: colors.forest
  },
  secondary: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  subtle: {
    backgroundColor: colors.soft
  },
  ghost: {
    backgroundColor: "transparent"
  },
  danger: {
    backgroundColor: colors.red
  },
  success: {
    backgroundColor: colors.success
  },
  pressed: {
    opacity: 0.78
  },
  disabled: {
    opacity: 0.55
  },
  text: {
    flexShrink: 1,
    minWidth: 0,
    fontSize: 16,
    fontWeight: "900",
    textAlign: "center"
  },
  smallText: {
    fontSize: 13
  },
  primaryText: {
    color: colors.surface
  },
  secondaryText: {
    color: colors.forest
  }
});
