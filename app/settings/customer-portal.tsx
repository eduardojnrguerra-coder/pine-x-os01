import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { Badge } from "@/src/components/Badge";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { customerPortalUrl, mergePaymentSettings } from "@/src/lib/customerPortal";
import { bookingRequestShareMessage, publicProfileShareMessage, publicProfileUrl } from "@/src/lib/growth/publicBusinessProfile";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate } from "@/src/utils/format";

export default function CustomerPortalSettings() {
  const {
    state,
    updateCustomerPortalSettings,
    updatePaymentSettings,
    updatePublicBusinessProfile,
    addCustomer,
    addJob,
    updatePublicRequest
  } = useApp();
  const profile = state.publicBusinessProfile;
  const paymentSettings = mergePaymentSettings({ existing: state.paymentSettings, profile: state.profile, userId: state.currentUser.id, businessId: state.businessId });
  const businessCardLink = publicProfileUrl(profile.slug);
  const latestPortalLink = state.customerPortalLinks[0]?.token ? customerPortalUrl(state.customerPortalLinks[0].token) : businessCardLink;

  function saveSettings() {
    updateCustomerPortalSettings({ enabled: state.customerPortalSettings.enabled, publicBusinessSlug: profile.slug });
    updatePublicBusinessProfile({
      businessName: profile.businessName,
      phone: profile.phone,
      whatsapp: profile.whatsapp,
      email: profile.email,
      areaServed: profile.areaServed,
      reviewLink: profile.reviewLink,
      slug: profile.slug,
      isPublished: profile.isPublished
    });
    Alert.alert("Customer portal saved", "Your customer-facing details are saved on this phone.");
  }

  function shareBusinessCard() {
    Share.share({ message: publicProfileShareMessage(profile) }).catch(() => undefined);
  }

  function shareBookingLink() {
    Share.share({ message: bookingRequestShareMessage(profile) }).catch(() => undefined);
  }

  function convertToCustomer(requestId: string) {
    const request = state.publicRequests.find((item) => item.id === requestId);
    if (!request) return;
    addCustomer({
      name: request.customerName,
      phone: request.customerPhone,
      whatsapp: request.customerPhone,
      email: "",
      address: request.address,
      notes: `Public request: ${request.serviceNeeded}\n${request.message}`
    });
    updatePublicRequest(requestId, { status: "reviewing" });
    Alert.alert("Customer created", "The request was saved as a customer.");
  }

  function convertToJob(requestId: string) {
    const request = state.publicRequests.find((item) => item.id === requestId);
    if (!request) return;
    const customer = state.customers.find((item) => item.phone === request.customerPhone || item.name.toLowerCase() === request.customerName.toLowerCase());
    const customerId = customer?.id ?? addCustomer({
      name: request.customerName,
      phone: request.customerPhone,
      whatsapp: request.customerPhone,
      email: "",
      address: request.address,
      notes: `Created from public request: ${request.serviceNeeded}`
    });
    addJob({
      customerId,
      customerName: request.customerName,
      customerPhone: request.customerPhone,
      title: request.serviceNeeded,
      description: request.message || request.serviceNeeded,
      dueDate: request.preferredDate || new Date().toISOString(),
      scheduledAt: request.preferredDate || new Date().toISOString(),
      price: 0,
      status: "New",
      notes: `Public request address: ${request.address}`,
      latestUpdate: "Request received from customer portal.",
      latestUpdateBy: "Pocket OS"
    });
    updatePublicRequest(requestId, { status: "converted_to_job" });
    Alert.alert("Job created", "The public request is now a job.");
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Customer Portal</Text>
      <Text tone="headline">Customer Portal</Text>
      <Text tone="muted">Share professional links for jobs, quotes, invoices, booking requests, payments, and reviews.</Text>

      <Card style={styles.heroCard}>
        <Text tone="title" style={styles.lightText}>Customer-facing links</Text>
        <Text style={styles.lightMuted}>Future URL: {latestPortalLink}</Text>
        <Text style={styles.lightMuted}>Private notes and internal job notes are never shown in customer previews.</Text>
        <Button title={state.customerPortalSettings.enabled ? "Portal Enabled" : "Enable Customer Portal"} icon="globe-outline" variant="secondary" onPress={() => updateCustomerPortalSettings({ enabled: !state.customerPortalSettings.enabled })} />
      </Card>

      <Card>
        <Text tone="title">Public business details</Text>
        <Field label="Business name" value={profile.businessName} onChangeText={(businessName) => updatePublicBusinessProfile({ businessName })} />
        <Field label="WhatsApp number" value={profile.whatsapp} keyboardType="phone-pad" onChangeText={(whatsapp) => updatePublicBusinessProfile({ whatsapp })} />
        <Field label="Phone" value={profile.phone} keyboardType="phone-pad" onChangeText={(phone) => updatePublicBusinessProfile({ phone })} />
        <Field label="Email" value={profile.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(email) => updatePublicBusinessProfile({ email })} />
        <Field label="Service area" value={profile.areaServed} onChangeText={(areaServed) => updatePublicBusinessProfile({ areaServed })} />
        <Field label="Google review link" value={profile.reviewLink} autoCapitalize="none" onChangeText={(reviewLink) => updatePublicBusinessProfile({ reviewLink })} />
        <Field label="Public business slug" value={profile.slug} autoCapitalize="none" onChangeText={(slug) => updatePublicBusinessProfile({ slug })} />
        <View style={styles.logoRow}>
          <BusinessLogo logo={state.profile.businessLogo} businessName={profile.businessName} variant="header" size={54} background="light" />
          <View style={styles.grow}>
            <Text tone="title">{state.profile.businessLogo ? "Business logo ready" : "Add your business logo"}</Text>
            <Text tone="muted">Your logo appears on customer links, quotes, invoices, and public previews.</Text>
          </View>
        </View>
        <Button title={state.profile.businessLogo ? "Adjust Logo" : "Add Business Logo"} icon="image-outline" variant="secondary" onPress={() => router.push("/settings/business-details" as never)} />
      </Card>

      <Card>
        <Text tone="title">Payment instructions</Text>
        <Text tone="muted">These appear on invoice customer previews. Avoid sharing anything you do not want customers to see.</Text>
        <Field label="Payment link" value={paymentSettings.paymentLink} autoCapitalize="none" onChangeText={(paymentLink) => updatePaymentSettings({ paymentLink })} />
        <Field label="Bank name" value={paymentSettings.bankName} onChangeText={(bankName) => updatePaymentSettings({ bankName })} />
        <Field label="Account name" value={paymentSettings.accountName} onChangeText={(accountName) => updatePaymentSettings({ accountName })} />
        <Field label="Account number" value={paymentSettings.accountNumber} keyboardType="number-pad" onChangeText={(accountNumber) => updatePaymentSettings({ accountNumber })} />
        <Field label="Branch code" value={paymentSettings.branchCode} keyboardType="number-pad" onChangeText={(branchCode) => updatePaymentSettings({ branchCode })} />
        <Field label="Payment reference instructions" value={paymentSettings.paymentReferenceInstructions} multiline style={styles.textArea} onChangeText={(paymentReferenceInstructions) => updatePaymentSettings({ paymentReferenceInstructions })} />
      </Card>

      <Card>
        <Text tone="title">Actions</Text>
        <Button title="Preview customer portal" icon="eye-outline" onPress={() => router.push("/portal/customer/demo" as never)} />
        <Button title="Copy business card link" icon="copy-outline" variant="secondary" onPress={() => copyTextToClipboard("Business card link", businessCardLink)} />
        <Button title="Share on WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => Linking.openURL(`https://wa.me/?text=${encodeURIComponent(publicProfileShareMessage(profile))}`).catch(shareBusinessCard)} />
        <Button title="Share booking/request link" icon="send-outline" variant="secondary" onPress={shareBookingLink} />
        <Button title="Open booking request preview" icon="clipboard-outline" variant="secondary" onPress={() => router.push("/booking-request-preview" as never)} />
        <Button title="Save settings" icon="save-outline" variant="success" onPress={saveSettings} />
      </Card>

      <Card>
        <Text tone="title">Public Requests</Text>
        <Text tone="muted">Customer requests submitted from your future public booking link appear here.</Text>
        {state.publicRequests.length ? state.publicRequests.map((request) => (
          <View key={request.id} style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <View style={styles.grow}>
                <Text tone="title">{request.customerName}</Text>
                <Text tone="muted">{request.serviceNeeded}</Text>
                <Text tone="muted">{request.preferredDate ? `Preferred: ${request.preferredDate}` : `Received: ${formatDate(request.createdAt)}`}</Text>
              </View>
              <Badge label={request.status} tone={request.status === "closed" ? "neutral" : request.status === "converted_to_job" ? "success" : "warning"} />
            </View>
            <Text>{request.message || "No message added."}</Text>
            <Text tone="muted">{request.customerPhone} - {request.address || "No address"}</Text>
            <Button title="Convert to customer" icon="person-add-outline" variant="secondary" onPress={() => convertToCustomer(request.id)} />
            <Button title="Convert to job" icon="briefcase-outline" onPress={() => convertToJob(request.id)} />
            <Button title="Mark as closed" icon="checkmark-circle-outline" variant="ghost" onPress={() => updatePublicRequest(request.id, { status: "closed" })} />
          </View>
        )) : <Text tone="muted">No public requests yet. Share your booking link when customers ask for prices or availability.</Text>}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: "#141816",
    borderColor: "#141816"
  },
  lightText: {
    color: colors.surface
  },
  lightMuted: {
    color: "#D6D0C4"
  },
  textArea: {
    minHeight: 104,
    paddingTop: spacing.md,
    textAlignVertical: "top"
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    padding: spacing.md,
    backgroundColor: colors.background
  },
  requestCard: {
    gap: spacing.sm,
    borderRadius: 14,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border
  },
  requestHeader: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "flex-start"
  },
  grow: {
    flex: 1
  }
});
