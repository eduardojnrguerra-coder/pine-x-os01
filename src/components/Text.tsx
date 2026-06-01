import { PropsWithChildren } from "react";
import { StyleSheet, Text as RNText, TextProps as RNTextProps } from "react-native";
import { colors } from "@/src/theme";

type TextProps = PropsWithChildren<RNTextProps & { tone?: "body" | "muted" | "title" | "headline" | "label" }>;

export function Text({ children, tone = "body", style, ...props }: TextProps) {
  return (
    <RNText {...props} style={[styles.base, styles[tone], style]}>
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.ink,
    fontWeight: "500",
    letterSpacing: 0
  },
  body: {
    fontSize: 16,
    lineHeight: 24
  },
  muted: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21
  },
  title: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "800"
  },
  headline: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "900"
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800"
  }
});
