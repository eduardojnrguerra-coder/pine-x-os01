import { useMemo, useState } from "react";
import { Image, ImageStyle, StyleSheet, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing } from "@/src/theme";
import { Text } from "@/src/components/Text";
import { logoVariantUri } from "@/src/lib/images/logoVariants";
import type { BusinessLogo as BusinessLogoRecord } from "@/src/types/businessLogo";

type Props = {
  logo?: BusinessLogoRecord;
  businessName?: string;
  variant: "thumbnail" | "square" | "header" | "document";
  size?: number;
  background?: "light" | "dark" | "transparent" | "white";
  showFallback?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
  imageStyle?: ImageStyle;
};

function initialsFromName(value?: string) {
  const words = (value || "Business").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "B";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.slice(0, 3).map((word) => word[0]).join("").toUpperCase();
}

export function BusinessLogo({ logo, businessName, variant, size, background = "white", showFallback = true, accessibilityLabel, style, imageStyle }: Props) {
  const [failed, setFailed] = useState(false);
  const uri = logoVariantUri(logo, variant);
  const fallback = useMemo(() => initialsFromName(businessName), [businessName]);
  const dimensions = variant === "header" || variant === "document"
    ? { width: size ? size * 2.8 : 132, height: size ?? 48 }
    : { width: size ?? 52, height: size ?? 52 };

  const backgroundStyle = background === "dark"
    ? styles.dark
    : background === "transparent"
      ? styles.transparent
      : background === "light"
        ? styles.light
        : styles.white;

  if (!uri || failed) {
    if (!showFallback) return null;
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel ?? `${businessName || "Business"} logo fallback`}
        style={[styles.wrap, backgroundStyle, dimensions, style]}
      >
        {businessName ? <Text style={[styles.initials, background === "dark" && styles.initialsLight]}>{fallback}</Text> : <Ionicons name="business-outline" size={Math.max(20, (size ?? 52) * 0.42)} color={background === "dark" ? colors.surface : colors.forest} />}
      </View>
    );
  }

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel ?? `${businessName || "Business"} logo`}
      style={[styles.wrap, backgroundStyle, dimensions, style]}
    >
      <Image source={{ uri }} resizeMode="contain" onError={() => setFailed(true)} style={[styles.image, imageStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 12,
    padding: spacing.xs
  },
  image: {
    width: "100%",
    height: "100%"
  },
  white: {
    backgroundColor: colors.surface
  },
  light: {
    backgroundColor: colors.soft
  },
  dark: {
    backgroundColor: colors.forest
  },
  transparent: {
    backgroundColor: "transparent"
  },
  initials: {
    color: colors.forest,
    fontSize: 18,
    fontWeight: "900"
  },
  initialsLight: {
    color: colors.surface
  }
});
