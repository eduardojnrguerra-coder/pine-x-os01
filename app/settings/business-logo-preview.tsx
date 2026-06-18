import { useMemo, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { analyseLogoWithVision } from "@/src/lib/ai/visionProvider";
import { processBusinessLogo, regenerateBusinessLogoVariants, selectBusinessLogo } from "@/src/lib/images/logoProcessor";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import type { BusinessLogo as BusinessLogoRecord, BusinessLogoBackground, BusinessLogoFit } from "@/src/types/businessLogo";

export default function BusinessLogoPreviewScreen() {
  const { state, setPendingBusinessLogo, saveBusinessLogoRecord } = useApp();
  const sourceLogo = state.pendingBusinessLogo ?? state.profile.businessLogo;
  const [fit, setFit] = useState<BusinessLogoFit>(sourceLogo?.preferredFit ?? "contain");
  const [background, setBackground] = useState<BusinessLogoBackground>(sourceLogo?.preferredBackground ?? "transparent");
  const [padding, setPadding] = useState(sourceLogo?.padding ?? 16);
  const [busy, setBusy] = useState(false);
  const [visionAdvice, setVisionAdvice] = useState("");

  const logo = useMemo(() => sourceLogo ? { ...sourceLogo, preferredFit: fit, preferredBackground: background, padding } : undefined, [sourceLogo, fit, background, padding]);

  if (!logo) {
    return (
      <Screen>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
        <Text tone="headline">No logo selected</Text>
        <Text tone="muted">Choose a logo from Business Profile first.</Text>
      </Screen>
    );
  }

  async function chooseAnother(source: "library" | "files" | "camera") {
    setBusy(true);
    try {
      const selected = await selectBusinessLogo(source);
      if (!selected) return;
      const processed = await processBusinessLogo(selected, { userId: state.currentUser.id, businessId: state.businessId });
      if (processed.processingStatus === "failed") {
        Alert.alert("Logo not ready", processed.processingError || "We could not prepare this file. Please choose a PNG, JPG or WebP image.");
        return;
      }
      setPendingBusinessLogo(processed);
      setFit(processed.preferredFit);
      setBackground(processed.preferredBackground);
      setPadding(processed.padding);
    } finally {
      setBusy(false);
    }
  }

  function showChooseAnother() {
    Alert.alert("Choose another image", "Pick another PNG, JPG or WebP logo.", [
      { text: "Photo Library", onPress: () => chooseAnother("library") },
      { text: "Files", onPress: () => chooseAnother("files") },
      { text: "Take Photo", onPress: () => chooseAnother("camera") },
      { text: "Cancel", style: "cancel" }
    ]);
  }

  async function regenerate() {
    if (!logo) return;
    setBusy(true);
    try {
      const regenerated = await regenerateBusinessLogoVariants(logo);
      setPendingBusinessLogo(regenerated);
      Alert.alert("Logo sizes regenerated", "Pocket OS recreated the app, quote, invoice and portal versions from your original image.");
    } catch {
      Alert.alert("Could not regenerate", "We could not finish preparing your logo. Your original image was not changed.");
    } finally {
      setBusy(false);
    }
  }

  function save() {
    if (!logo) return;
    saveBusinessLogoRecord(logo);
    trackSafeEvent(state.profile.businessLogo ? "business_logo_replaced" : "business_logo_saved", { screen: "business_logo_preview" }).catch(() => undefined);
    Alert.alert("Logo saved", "Your logo is ready for Pocket OS, quotes, invoices and customer pages.", [
      { text: "OK", onPress: () => router.back() }
    ]);
  }

  function adjustFit(nextFit: BusinessLogoFit) {
    setFit(nextFit);
    trackSafeEvent("business_logo_adjusted", { screen: "business_logo_preview", status: nextFit }).catch(() => undefined);
  }

  async function askForVisionAdvice() {
    if (!logo) return;
    Alert.alert("Ask AI to check this logo?", "This sends a copy of the logo image to your configured local AI model for visual advice only. It will not change the logo.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Check logo",
        onPress: async () => {
          setBusy(true);
          try {
            const advice = await analyseLogoWithVision({ imageUri: logo.originalUri, userConfirmed: true });
            setVisionAdvice([
              advice.summary,
              advice.suggestedFit ? `Suggested fit: ${advice.suggestedFit}` : "",
              advice.suggestedBackground ? `Suggested background: ${advice.suggestedBackground}` : "",
              advice.warnings.length ? `Warnings: ${advice.warnings.join(", ")}` : "",
              `Model: ${advice.model}`
            ].filter(Boolean).join("\n"));
          } catch (error) {
            setVisionAdvice(error instanceof Error ? error.message : "AI logo advice is unavailable right now. Normal logo processing still works.");
          } finally {
            setBusy(false);
          }
        }
      }
    ]);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Business Logo</Text>
      <Text tone="headline">Your logo is ready</Text>
      <Text tone="muted">Pocket OS prepared clean sizes for the app, quotes, invoices and customer pages. Your original image is kept safely.</Text>

      {logo.qualityWarning ? <Card style={styles.warningCard}><Text>{logo.qualityWarning}</Text></Card> : null}
      {logo.contrastWarning ? <Card style={styles.warningCard}><Text>{logo.contrastWarning}</Text></Card> : null}

      <Card>
        <Text tone="title">Preview</Text>
        <Text tone="muted">Logos use fit mode by default so text and icons are not cut off.</Text>
        <View style={styles.appHeaderPreview}>
          <BusinessLogo logo={logo} businessName={state.profile.businessName} variant="thumbnail" size={52} background="light" />
          <View style={styles.grow}>
            <Text tone="title">{state.profile.businessName || "Your business"}</Text>
            <Text tone="muted">Saved on this phone</Text>
          </View>
        </View>
        <View style={styles.previewGrid}>
          <PreviewBox title="Square business card" logo={logo} variant="square" background="light" />
          <PreviewBox title="Public profile" logo={logo} variant="header" background="white" wide />
          <PreviewBox title="Quote / invoice header" logo={logo} variant="document" background="white" wide />
          <PreviewBox title="Dark background" logo={logo} variant="header" background="dark" wide />
          <PreviewBox title="Light background" logo={logo} variant="header" background="light" wide />
        </View>
      </Card>

      <Card>
        <Text tone="title">Adjust</Text>
        <View style={styles.chips}>
          <OptionChip label="Fit full logo" selected={fit === "contain"} onPress={() => adjustFit("contain")} />
          <OptionChip label="Fill space" selected={fit === "cover"} onPress={() => adjustFit("cover")} />
          <OptionChip label="Add padding" selected={fit === "padding"} onPress={() => adjustFit("padding")} />
        </View>
        <View style={styles.chips}>
          <OptionChip label="Transparent background" selected={background === "transparent"} onPress={() => setBackground("transparent")} />
          <OptionChip label="White background" selected={background === "white"} onPress={() => setBackground("white")} />
          <OptionChip label="Use dark card" selected={background === "dark"} onPress={() => setBackground("dark")} />
        </View>
        <View style={styles.actions}>
          <Button title="More padding" icon="add-outline" variant="secondary" onPress={() => setPadding((value) => Math.min(40, value + 4))} />
          <Button title="Less padding" icon="remove-outline" variant="secondary" onPress={() => setPadding((value) => Math.max(0, value - 4))} />
          <Button title="Regenerate sizes" icon="refresh-outline" variant="secondary" onPress={regenerate} loading={busy} />
        </View>
        <Text tone="muted">Reposition controls can be added later. For now Pocket OS centres the full logo so it does not get cropped.</Text>
      </Card>

      <Card>
        <Text tone="title">Optional AI logo advice</Text>
        <Text tone="muted">Normal resizing is done by Pocket OS. You can optionally ask the vision model for advice about contrast, whitespace, or cropping risk.</Text>
        {visionAdvice ? <Text>{visionAdvice}</Text> : null}
        <Button title="Ask AI to Check Logo" icon="sparkles-outline" variant="secondary" onPress={askForVisionAdvice} loading={busy} />
      </Card>

      <Button title="Save Logo" icon="checkmark-outline" variant="success" onPress={save} />
      <Button title="Choose Another" icon="image-outline" variant="secondary" onPress={showChooseAnother} loading={busy} />
    </Screen>
  );
}

function PreviewBox({ title, logo, variant, background, wide }: { title: string; logo: BusinessLogoRecord; variant: "thumbnail" | "square" | "header" | "document"; background: "light" | "dark" | "transparent" | "white"; wide?: boolean }) {
  return (
    <View style={[styles.previewBox, wide && styles.previewBoxWide]}>
      <BusinessLogo logo={logo} businessName="Business" variant={variant} size={wide ? 56 : 92} background={background} />
      <Text tone="muted" style={styles.previewTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  warningCard: {
    borderColor: colors.gold,
    backgroundColor: "#FFFCF0"
  },
  appHeaderPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderRadius: 16,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  grow: {
    flex: 1
  },
  previewGrid: {
    gap: spacing.sm
  },
  previewBox: {
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  previewBoxWide: {
    alignItems: "stretch"
  },
  previewTitle: {
    textAlign: "center"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  actions: {
    gap: spacing.sm
  }
});
