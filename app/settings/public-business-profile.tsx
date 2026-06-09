import { useMemo, useState } from "react";
import { Alert, Image, Linking, Share, StyleSheet, Switch, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { HelpLink } from "@/src/components/help/HelpLink";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { trackGrowthEvent } from "@/src/lib/analytics/growthEvents";
import { canRemoveBranding } from "@/src/lib/billing/usageLimits";
import { bookingRequestShareMessage, mergePublicProfileWithBusinessProfile, publicProfileShareMessage, publicProfileUrl, slugifyBusinessName } from "@/src/lib/growth/publicBusinessProfile";
import { syncPublicBusinessProfile } from "@/src/lib/supabase/sync";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

export default function PublicBusinessProfileScreen() {
  const { state, updatePublicBusinessProfile, saveShareEvent } = useApp();
  const isPaidPlan = canRemoveBranding(state);
  const profile = useMemo(
    () => mergePublicProfileWithBusinessProfile(state.publicBusinessProfile, state.profile, state.currentUser.id, state.businessId),
    [state.businessId, state.currentUser.id, state.profile, state.publicBusinessProfile]
  );
  const [businessName, setBusinessName] = useState(profile.businessName);
  const [logoUri, setLogoUri] = useState(profile.logoUri ?? "");
  const [description, setDescription] = useState(profile.description);
  const [servicesText, setServicesText] = useState(profile.services.join(", "));
  const [areaServed, setAreaServed] = useState(profile.areaServed);
  const [phone, setPhone] = useState(profile.phone);
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp);
  const [email, setEmail] = useState(profile.email);
  const [openingHours, setOpeningHours] = useState(profile.openingHours);
  const [reviewLink, setReviewLink] = useState(profile.reviewLink);
  const [slug, setSlug] = useState(profile.slug);
  const [isPublished, setIsPublished] = useState(profile.isPublished);
  const [brandingEnabled, setBrandingEnabled] = useState(isPaidPlan ? profile.brandingEnabled : true);

  const services = servicesText.split(",").map((service) => service.trim()).filter(Boolean);
  const url = publicProfileUrl(slugifyBusinessName(slug || businessName));
  const shareProfile = {
    ...profile,
    businessName,
    logoUri,
    description,
    services,
    areaServed,
    phone,
    whatsapp,
    email,
    openingHours,
    reviewLink,
    slug: slugifyBusinessName(slug || businessName),
    isPublished,
    brandingEnabled: isPaidPlan ? brandingEnabled : true
  };

  async function chooseLogo() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Gallery not allowed", "You can still publish your business profile without a logo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8
    });
    if (result.canceled || !result.assets.length) return;
    setLogoUri(result.assets[0].uri);
  }

  async function saveProfile() {
    const savedProfile = {
      businessName: businessName.trim() || "My Business",
      logoUri: logoUri || undefined,
      description: description.trim(),
      services,
      areaServed: areaServed.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      openingHours: openingHours.trim(),
      reviewLink: reviewLink.trim(),
      slug: slugifyBusinessName(slug || businessName),
      isPublished,
      brandingEnabled: isPaidPlan ? brandingEnabled : true
    };
    updatePublicBusinessProfile({
      ...savedProfile
    });
    trackGrowthEvent("business_card_created", { screen: "public_business_profile", plan: state.currentPlan }).catch(() => undefined);
    const result = await syncPublicBusinessProfile({ ...profile, ...savedProfile, userId: state.currentUser.id, businessId: state.businessId });
    Alert.alert("Profile saved", result.ok ? "Your public business profile is saved and ready for cloud publishing." : "Your public business profile is saved on this phone. Cloud publishing will sync when Supabase is configured.");
  }

  function shareNative(target: "business_card" | "booking_link" = "business_card") {
    const message = target === "booking_link" ? bookingRequestShareMessage(shareProfile) : publicProfileShareMessage(shareProfile);
    Share.share({ message, url }).catch(() => undefined);
    saveShareEvent({ type: target, target: url, channel: "share_sheet" });
    trackGrowthEvent("business_card_shared", { screen: "public_business_profile", source: target, plan: state.currentPlan }).catch(() => undefined);
  }

  function shareWhatsApp() {
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(publicProfileShareMessage(shareProfile))}`)
      .catch(() => Alert.alert("Could not open WhatsApp", "Use Share Business Card instead."));
    saveShareEvent({ type: "business_card", target: url, channel: "whatsapp" });
    trackGrowthEvent("business_card_shared", { screen: "public_business_profile", source: "whatsapp", plan: state.currentPlan }).catch(() => undefined);
  }

  function shareFacebook() {
    Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`)
      .catch(() => Alert.alert("Could not open Facebook", "Use Share Business Card instead."));
    saveShareEvent({ type: "business_card", target: url, channel: "facebook" });
    trackGrowthEvent("business_card_shared", { screen: "public_business_profile", source: "facebook", plan: state.currentPlan }).catch(() => undefined);
  }

  function copyLink() {
    Share.share({ message: url }).catch(() => undefined);
    saveShareEvent({ type: "business_card", target: url, channel: "copy" });
    trackGrowthEvent("business_card_shared", { screen: "public_business_profile", source: "copy_link", plan: state.currentPlan }).catch(() => undefined);
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      </View>

      <Text tone="label">Settings</Text>
      <Text tone="headline">Public Business Profile</Text>
      <Text tone="muted">Create a simple business card link customers can use to contact you, request a quote, or leave a review.</Text>

      <Card style={styles.linkCard}>
        <View style={styles.row}>
          <Text tone="title">Your future public link</Text>
          <HelpIcon articleId="public_business_profile" />
        </View>
        <Text style={styles.linkText}>{url}</Text>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text>{isPublished ? "Published" : "Not published yet"}</Text>
            <Text tone="muted">Backend public routing can connect to this slug later.</Text>
          </View>
          <Switch
            value={isPublished}
            thumbColor={isPublished ? colors.forest : colors.surface}
            trackColor={{ true: colors.soft, false: colors.border }}
            onValueChange={setIsPublished}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.row}>
          <Text tone="title">Business card details</Text>
          <HelpIcon articleId="public_business_profile" />
        </View>
        <Button title={logoUri ? "Change Logo" : "Add Logo"} icon="image-outline" variant="secondary" onPress={chooseLogo} />
        {logoUri ? <Image source={{ uri: logoUri }} style={styles.logoPreview} /> : null}
        <Field label="Business name" value={businessName} onChangeText={(value) => {
          setBusinessName(value);
          if (!slug || slug === slugifyBusinessName(businessName)) setSlug(slugifyBusinessName(value));
        }} />
        <Field label="Short description" value={description} multiline onChangeText={setDescription} style={styles.textArea} />
        <Field label="Services" value={servicesText} onChangeText={setServicesText} placeholder="Geysers, leaks, drain unblocking" />
        <HelpLink articleId="public_business_profile" label="What should I put on my profile?" />
        <Field label="Area served" value={areaServed} onChangeText={setAreaServed} />
        <Field label="Phone" value={phone} keyboardType="phone-pad" onChangeText={setPhone} />
        <Field label="WhatsApp number" value={whatsapp} keyboardType="phone-pad" onChangeText={setWhatsapp} />
        <HelpLink articleId="whatsapp_number" label="Which WhatsApp number should I use?" />
        <Field label="Email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={setEmail} />
        <Field label="Opening hours" value={openingHours} onChangeText={setOpeningHours} />
        <Field label="Google review link" value={reviewLink} autoCapitalize="none" onChangeText={setReviewLink} />
        <HelpLink articleId="google_review_link" />
        <Field label="Public slug" value={slug} autoCapitalize="none" onChangeText={(value) => setSlug(slugifyBusinessName(value))} />
      </Card>

      <Card>
        <Text tone="title">Branding</Text>
        <Text tone="muted">Free plan profiles show: Powered by Pine X Pocket OS. Paid plans can remove it.</Text>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text>Show Pocket OS branding</Text>
            {!isPaidPlan ? <Text tone="muted">Upgrade to remove branding.</Text> : null}
          </View>
          <Switch
            value={!isPaidPlan ? true : brandingEnabled}
            disabled={!isPaidPlan}
            thumbColor={brandingEnabled ? colors.forest : colors.surface}
            trackColor={{ true: colors.soft, false: colors.border }}
            onValueChange={setBrandingEnabled}
          />
        </View>
      </Card>

      <Card>
        <Text tone="title">Share business card</Text>
        <Button title="Save Profile" icon="save-outline" onPress={saveProfile} />
        <Button title="Preview Profile" icon="eye-outline" variant="secondary" onPress={() => {
          saveProfile().catch(() => undefined);
          router.push("/settings/public-business-profile-preview" as never);
        }} />
        <Button title="Copy Link" icon="copy-outline" variant="secondary" onPress={copyLink} />
        <Button title="Share on WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={shareWhatsApp} />
        <Button title="Share on Facebook" icon="logo-facebook" variant="secondary" onPress={shareFacebook} />
        <Button title="Share Business Card" icon="share-social-outline" variant="secondary" onPress={() => shareNative("business_card")} />
        <Button title="Send booking/request link" icon="chatbubble-ellipses-outline" variant="secondary" onPress={() => shareNative("booking_link")} />
        <Button title="Customer request form" icon="clipboard-outline" variant="secondary" onPress={() => router.push("/public-request-demo" as never)} />
        <View style={styles.qrPlaceholder}>
          <Text tone="title">QR code placeholder</Text>
          <Text tone="muted">A QR code can be generated here once the public backend is connected.</Text>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    alignItems: "flex-start"
  },
  linkCard: {
    borderColor: "#D7D2C6",
    backgroundColor: "#FCFBF7"
  },
  linkText: {
    color: colors.forest,
    fontSize: 15,
    fontWeight: "900"
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  },
  grow: {
    flex: 1
  },
  logoPreview: {
    width: 96,
    height: 96,
    borderRadius: 8,
    backgroundColor: colors.soft
  },
  textArea: {
    minHeight: 104,
    paddingTop: spacing.md,
    textAlignVertical: "top"
  },
  qrPlaceholder: {
    gap: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  }
});
