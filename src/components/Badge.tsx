import { StyleSheet, View } from "react-native";
import { colors } from "@/src/theme";
import { Text } from "@/src/components/Text";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: "neutral" | "success" | "warning" | "danger" }) {
  return (
    <View style={[styles.badge, styles[tone]]}>
      <Text style={[styles.text, tone === "neutral" ? styles.neutralText : styles.lightText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    minHeight: 28,
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  neutral: {
    backgroundColor: colors.soft
  },
  success: {
    backgroundColor: colors.success
  },
  warning: {
    backgroundColor: colors.warning
  },
  danger: {
    backgroundColor: colors.red
  },
  text: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "none"
  },
  neutralText: {
    color: colors.forest
  },
  lightText: {
    color: colors.surface
  }
});
