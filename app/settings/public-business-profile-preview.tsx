import { Image, Linking, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { mergePublicProfileWithBusinessProfile, publicProfileShareMessage, publicProfileUrl } from "@/src/lib/growth/publicBusinessProfile";
import { canRemoveBranding } from "@/src/lib/billing/usageLimits";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function PublicBusinessProfilePreviewScreen() {
  const { state } = useApp();
  const profile = mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId);
  const showBranding = !canRemoveBranding(state) || profile.brandingEnabled;
  const url = publicProfileUrl(profile.slug);

  function shareProfile() {
    Share.share({ message: publicProfileShareMessage(profile), url }).catch(() => undefined);
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>

      <Text tone="label">Preview</Text>
      <Text tone="headline">Business Card</Text>
      <Text tone="muted">{url}</Text>

      <Card style={styles.profileCard}>
        <View style={styles.header}>
          {profile.logoUri ? (
            <Image source={{ uri: profile.logoUri }} style={styles.logo} />
          ) : (
            <View style={styles.logoFallback}>
              <Text style={styles.logoLetter}>{profile.businessName.slice(0, 1).toUpperCase() || "B"}</Text>
            </View>
          )}
          <View style={styles.grow}>
            <Text tone="headline">{profile.businessName}</Text>
            <Text tone="muted">{profile.areaServed || "Local service area"}</Text>
          </View>
          <Badge label={profile.isPublished ? "Published" : "Draft"} tone={profile.isPublished ? "success" : "neutral"} />
        </View>

        <Text>{profile.description || "Tell customers what you do and why they should contact you."}</Text>

        <View style={styles.serviceWrap}>
          {(profile.services.length ? profile.services : ["Request a quote"]).map((service) => (
            <View key={service} style={styles.serviceChip}>
              <Text style={styles.serviceText}>{service}</Text>
            </View>
          ))}
        </View>

        <View style={styles.innerPanel}>
          <Text tone="title">Contact</Text>
          <InfoRow label="Phone" value={profile.phone || "Not set"} />
          <InfoRow label="WhatsApp" value={profile.whatsapp || "Not set"} />
          <InfoRow label="Email" value={profile.email || "Not set"} />
          <InfoRow label="Opening hours" value={profile.openingHours || "Not set"} />
        </View>

        <View style={styles.actions}>
          <Button title="WhatsApp" icon="logo-whatsapp" onPress={() => profile.whatsapp ? Linking.openURL(`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`) : undefined} />
          <Button title="Call" icon="call-outline" variant="secondary" onPress={() => profile.phone ? Linking.openURL(`tel:${profile.phone.replace(/\D/g, "")}`) : undefined} />
          <Button title="Request Quote" icon="document-text-outline" variant="secondary" onPress={() => undefined} disabled />
          {profile.reviewLink ? <Button title="Leave Review" icon="star-outline" variant="secondary" onPress={() => Linking.openURL(profile.reviewLink)} /> : null}
        </View>

        <View style={styles.testimonialPlaceholder}>
          <Text tone="title">Customer reviews</Text>
          <Text tone="muted">Testimonials can appear here later.</Text>
        </View>

        {showBranding ? <Text tone="muted" style={styles.branding}>Powered by Pine X Pocket OS</Text> : null}
      </Card>

      <Button title="Share Business Card" icon="share-social-outline" onPress={shareProfile} />
      <Button title="Edit Profile" icon="create-outline" variant="secondary" onPress={() => router.push("/settings/public-business-profile" as never)} />
      <Card style={styles.qrPlaceholder}>
        <Text tone="title">QR code placeholder</Text>
        <Text tone="muted">This will show a scannable business card code when public routing is connected.</Text>
      </Card>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text tone="muted">{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  profileCard: {
    gap: spacing.lg
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 8,
    backgroundColor: colors.soft
  },
  logoFallback: {
    width: 72,
    height: 72,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.forest
  },
  logoLetter: {
    color: colors.surface,
    fontSize: 28,
    fontWeight: "900"
  },
  serviceWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  serviceChip: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background
  },
  serviceText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: "800"
  },
  innerPanel: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  infoValue: {
    flex: 1,
    color: colors.ink,
    fontWeight: "900",
    textAlign: "right"
  },
  actions: {
    gap: spacing.sm
  },
  testimonialPlaceholder: {
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  branding: {
    textAlign: "center"
  },
  qrPlaceholder: {
    borderStyle: "dashed"
  }
});
