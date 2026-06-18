import { Alert, Linking, Share, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { BusinessLogo } from "@/src/components/business/BusinessLogo";
import { Card } from "@/src/components/Card";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { buildJobShareMessage, createPortalToken, customerFriendlyJobStatus, customerStatusTimeline, publicJobUrl } from "@/src/lib/customerPortal";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { formatDate } from "@/src/utils/format";

export default function JobCustomerViewPreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, saveCustomerPortalLink } = useApp();
  const job = state.jobs.find((item) => item.id === id) ?? state.jobs[0];
  const customer = state.customers.find((item) => item.id === job?.customerId);
  const currentStatus = job ? customerFriendlyJobStatus(job.status) : "Request received";
  const activeIndex = Math.max(0, customerStatusTimeline.indexOf(currentStatus));
  const existingLink = job ? state.customerPortalLinks.find((link) => link.jobId === job.id && link.type === "job" && link.status === "active") : undefined;
  const token = existingLink?.token ?? createPortalToken("job");
  const link = publicJobUrl(token);

  if (!job) {
    return (
      <Screen>
        <Text tone="headline">No job to preview yet</Text>
        <Text tone="muted">Create a job first, then preview the customer view.</Text>
        <Button title="Back" icon="arrow-back-outline" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  function ensureLink() {
    if (existingLink) return existingLink;
    return saveCustomerPortalLink({ customerId: job.customerId, jobId: job.id, type: "job", token });
  }

  function shareJob() {
    const saved = ensureLink();
    const message = buildJobShareMessage({ businessName: state.profile.businessName || state.publicBusinessProfile.businessName, job, customer, token: saved.token });
    Share.share({ message }).catch(() => undefined);
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Customer View Preview</Text>
      <Text tone="headline">Job status page</Text>
      <Text tone="muted">This is what your customer can see. Internal notes are hidden.</Text>

      <Card style={styles.businessCard}>
        <BusinessLogo logo={state.profile.businessLogo} businessName={state.profile.businessName || state.publicBusinessProfile.businessName} variant="header" size={52} background="white" />
        <Text tone="label">{state.profile.businessName || state.publicBusinessProfile.businessName}</Text>
        <Text tone="headline">{job.title}</Text>
        <Badge label={currentStatus} tone={job.status === "Completed" || job.status === "Paid" ? "success" : "warning"} />
        <Text tone="muted">{formatDate(job.scheduledAt ?? job.dueDate)}</Text>
        {customer?.address ? <Text tone="muted">{customer.address}</Text> : null}
        {job.customerPhone || customer?.phone ? <Text>{customer?.phone ?? job.customerPhone}</Text> : null}
        <View style={styles.actions}>
          <Button title="Contact" icon="call-outline" variant="secondary" onPress={() => state.publicBusinessProfile.phone ? Linking.openURL(`tel:${state.publicBusinessProfile.phone}`) : Alert.alert("No phone number", "Add a business phone number in Customer Portal settings.")} />
          <Button title="WhatsApp" icon="logo-whatsapp" variant="secondary" onPress={() => state.publicBusinessProfile.whatsapp ? Linking.openURL(`https://wa.me/${state.publicBusinessProfile.whatsapp.replace(/[^\d]/g, "")}`) : Alert.alert("No WhatsApp", "Add a WhatsApp number in Customer Portal settings.")} />
        </View>
      </Card>

      <Card>
        <Text tone="title">Latest update</Text>
        <Text>{job.latestUpdate || "Your request has been received."}</Text>
        <Text tone="muted">{job.latestUpdateAt ? formatDate(job.latestUpdateAt) : "Updated by the business"}</Text>
      </Card>

      <Card>
        <Text tone="title">Status timeline</Text>
        {customerStatusTimeline.map((status, index) => (
          <View key={status} style={styles.timelineRow}>
            <View style={[styles.dot, index <= activeIndex && styles.dotActive]} />
            <View style={styles.grow}>
              <Text>{status}</Text>
              {status === currentStatus ? <Text tone="muted">Current step</Text> : null}
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Text tone="title">Share this job page</Text>
        <Text tone="muted">Future public link: {link}</Text>
        <Button title="Share Job Link" icon="share-outline" onPress={shareJob} />
        <Button title="Copy Job Link" icon="copy-outline" variant="secondary" onPress={() => copyTextToClipboard("Job link", link)} />
        {state.currentPlan === "free" ? <Text tone="muted">Powered by Pine X Pocket OS</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  businessCard: { backgroundColor: "#FFFCF7", borderColor: "#E9E1D2" },
  actions: { gap: spacing.sm },
  timelineRow: { flexDirection: "row", gap: spacing.sm, paddingVertical: spacing.sm },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.border, marginTop: 4 },
  dotActive: { backgroundColor: colors.forest },
  grow: { flex: 1 }
});
