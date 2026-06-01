import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getDueDate, getTradeConfig, tradeConfigs } from "@/src/data/tradeTemplates";
import { createReferralInfo } from "@/src/lib/growth/referrals";
import { completeFlowTimer, startFlowTimer, trackEvent } from "@/src/lib/analytics/analytics";
import { NotificationSetupResult, requestNotificationAccess, scheduleLocalNotificationDemo } from "@/src/services/notifications";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { BusinessProfile, BusinessType } from "@/src/types";

type DateChoice = "Now" | "Today" | "Tomorrow" | "Pick date";

const tradeOptions = Object.keys(tradeConfigs) as BusinessType[];
const dateChoices: DateChoice[] = ["Now", "Today", "Tomorrow", "Pick date"];

export default function Onboarding() {
  const { completeOnboarding, addCustomer, addJob, state, saveStatus, updateReferralInfo } = useApp();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState<BusinessProfile>({
    ...state.profile,
    helpGoals: state.profile.helpGoals ?? []
  });
  const [job, setJob] = useState({
    customerName: "",
    customerPhone: "",
    title: "",
    dateChoice: "Today" as DateChoice,
    customDate: ""
  });
  const [createdJobId, setCreatedJobId] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState(state.referralInfo?.referralCode ?? "");

  const tradeConfig = getTradeConfig(profile.businessType);

  useEffect(() => {
    trackEvent("onboarding_started", { screen: "onboarding" }).catch(() => undefined);
  }, []);

  function patchProfile(value: Partial<BusinessProfile>) {
    setProfile((current) => ({ ...current, ...value }));
  }

  function patchJob(value: Partial<typeof job>) {
    setJob((current) => ({ ...current, ...value }));
  }

  function finishSetup(notificationsEnabled: boolean, pushToken?: string, nextRoute: "/(tabs)" | "/settings/setup-centre" = "/(tabs)") {
    trackEvent("onboarding_completed", { screen: "onboarding", status: notificationsEnabled ? "notifications_enabled" : "notifications_skipped" }).catch(() => undefined);
    if (referralCode.trim()) updateReferralInfo(createReferralInfo({ referralCode, industry: profile.businessType, source: "onboarding" }));
    completeOnboarding(profile, { ...state.notifications, enabled: notificationsEnabled, pushToken });
    router.replace(nextRoute as never);
  }

  function skipToHome() {
    finishSetup(false);
  }

  function saveFirstJob() {
    const customerName = job.customerName.trim() || "New customer";
    const title = job.title.trim() || tradeConfig.templates[0] || "Job";
    const dueDate = job.dateChoice === "Pick date" && job.customDate.trim() ? new Date(job.customDate).toISOString() : getDueDate(job.dateChoice);
    const customerId = addCustomer({
      name: customerName,
      phone: job.customerPhone,
      whatsapp: job.customerPhone,
      email: "",
      address: "",
      notes: "Created during quick setup."
    });
    const jobId = addJob({
      customerId,
      title,
      description: title,
      dueDate,
      price: 0,
      status: "New",
      notes: "",
      reminderDate: dueDate
    });
    setCreatedJobId(jobId);
    trackEvent("first_job_created", { screen: "onboarding", entityType: "job" }).catch(() => undefined);
    completeFlowTimer("time_to_first_job").catch(() => undefined);
    setStep(4);
  }

  async function enableReminder() {
    setBusy(true);
    let setup: NotificationSetupResult = { granted: false };
    try {
      setup = await requestNotificationAccess({ includePushToken: false, timeoutMs: 5000 });
      if (setup.granted) {
        await scheduleLocalNotificationDemo().catch((error) => console.warn("Local reminder demo failed", error));
      }
    } catch (error) {
      console.warn("Reminder setup failed", error);
    } finally {
      setBusy(false);
      if (!setup.granted) {
        Alert.alert("No problem", "Reminders can be turned on later in Settings.");
      }
      finishSetup(setup.granted, setup.pushToken);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text tone="label">Pine X Pocket OS</Text>
        <Text tone="headline">{step === 0 ? "Run today's jobs from your phone." : step === 3 ? "Add your first job" : "Quick setup"}</Text>
        <Text tone="muted">
          {step === 0
            ? "Create jobs, remember follow-ups, send quotes, and get paid without messy paperwork."
            : saveStatus === "saving"
              ? "Saving..."
              : saveStatus === "error"
                ? "Could not save. Try again."
                : "Saved on this phone"}
        </Text>
      </View>

      {step === 0 ? (
        <Card style={styles.heroCard}>
          <Text tone="title">Just get the job booked and get paid.</Text>
          <Text>No long setup. No logo, VAT, or invoice settings right now. We start with one job.</Text>
          <Button title="Start" icon="arrow-forward-outline" testID="onboarding.startButton" onPress={() => {
            startFlowTimer("time_to_first_job").catch(() => undefined);
            setStep(1);
          }} />
        </Card>
      ) : null}

      {step === 1 ? (
        <Card>
          <Text tone="title">What kind of work do you do most?</Text>
          <View style={styles.tradeGrid}>
            {tradeOptions.map((type) => (
              <Card key={type} style={[styles.tradeCard, profile.businessType === type && styles.tradeSelected]}>
                <Button title={type} icon="briefcase-outline" testID={`onboarding.trade.${type.toLowerCase().replace(/\s+/g, "-")}`} variant={profile.businessType === type ? "success" : "secondary"} size="normal" onPress={() => {
                  trackEvent("trade_selected", { screen: "onboarding", status: type }).catch(() => undefined);
                  patchProfile({ businessType: type });
                }} />
                <Text tone="muted">{tradeConfigs[type].example}</Text>
              </Card>
            ))}
          </View>
          <Button title="Next" icon="arrow-forward-outline" testID="onboarding.trade.nextButton" onPress={() => setStep(2)} disabled={!profile.businessType} />
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <Text tone="title">Just the basics</Text>
          <Field testID="onboarding.profile.ownerNameInput" label="Your name" value={profile.ownerName} onChangeText={(ownerName) => patchProfile({ ownerName })} />
          <Field testID="onboarding.profile.businessNameInput" label="Business name" value={profile.businessName} onChangeText={(businessName) => patchProfile({ businessName })} />
          <Field testID="onboarding.profile.phoneInput" label="Phone (optional)" value={profile.phone} keyboardType="phone-pad" onChangeText={(phone) => patchProfile({ phone, whatsapp: phone })} />
          <Field testID="onboarding.profile.serviceAreaInput" label="Service area (optional)" value={profile.serviceArea} onChangeText={(serviceArea) => patchProfile({ serviceArea })} />
          <Field label="Country" value={profile.country ?? "South Africa"} onChangeText={(country) => patchProfile({ country })} />
          <Field label="Currency" value={profile.currency ?? "ZAR"} autoCapitalize="characters" onChangeText={(currency) => patchProfile({ currency })} />
          <Field label="Referral code optional" value={referralCode} autoCapitalize="characters" onChangeText={setReferralCode} />
          <Text tone="muted">Invite 3 businesses and get 1 month free. Referral tracking is a placeholder for now.</Text>
          <Button title="Add first job" icon="add-circle-outline" testID="onboarding.profile.addFirstJobButton" onPress={() => {
            trackEvent("first_job_started", { screen: "onboarding" }).catch(() => undefined);
            setStep(3);
          }} disabled={!profile.ownerName.trim() || !profile.businessName.trim()} />
        </Card>
      ) : null}

      {step === 3 ? (
        <>
          <Card>
            <Text tone="title">Who is this for?</Text>
            <Field testID="onboarding.firstJob.customerNameInput" label="Customer name" value={job.customerName} onChangeText={(customerName) => patchJob({ customerName })} />
            <Field testID="onboarding.firstJob.customerPhoneInput" label="Customer phone" value={job.customerPhone} keyboardType="phone-pad" onChangeText={(customerPhone) => patchJob({ customerPhone })} />
          </Card>
          <Card>
            <Text tone="title">What needs to be done?</Text>
            <View style={styles.chips}>
              {tradeConfig.templates.map((template) => (
                <OptionChip key={template} testID={`onboarding.firstJob.template.${template.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} label={template} selected={job.title === template} onPress={() => patchJob({ title: template })} />
              ))}
            </View>
            <Field testID="onboarding.firstJob.titleInput" label="Or type your own" value={job.title} onChangeText={(title) => patchJob({ title })} />
          </Card>
          <Card>
            <Text tone="title">When?</Text>
            <View style={styles.chips}>
              {dateChoices.map((choice) => (
                <OptionChip key={choice} testID={`onboarding.firstJob.date.${choice.toLowerCase().replace(/\s+/g, "-")}`} label={choice} selected={job.dateChoice === choice} onPress={() => patchJob({ dateChoice: choice })} />
              ))}
            </View>
            {job.dateChoice === "Pick date" ? <Field testID="onboarding.firstJob.customDateInput" label="Date" value={job.customDate} placeholder="2026-05-28" onChangeText={(customDate) => patchJob({ customDate })} /> : null}
            <Button title="Save first job" icon="checkmark-outline" testID="onboarding.firstJob.saveButton" onPress={saveFirstJob} disabled={!job.customerName.trim()} />
            <Button title="Skip and go to Home" icon="home-outline" testID="onboarding.skipButton" variant="ghost" onPress={skipToHome} />
          </Card>
        </>
      ) : null}

      {step === 4 ? (
        <Card>
          <Text tone="title">Want a reminder before this job?</Text>
          <Text tone="muted">{createdJobId ? "Your first job is saved. You can turn on a reminder now, or skip it." : "You can turn reminders on later from Settings."}</Text>
          <Button title="Yes, remind me" icon="notifications-outline" testID="onboarding.notifications.enableButton" onPress={enableReminder} loading={busy} />
          <Button title="Not now" icon="close-outline" testID="onboarding.notifications.notNowButton" variant="secondary" onPress={() => finishSetup(false)} disabled={busy} />
          <Button title="Open Setup Centre" icon="list-outline" testID="onboarding.notifications.setupCentreButton" variant="secondary" onPress={() => finishSetup(false, undefined, "/settings/setup-centre")} disabled={busy} />
          <Button title="Go to Home" icon="home-outline" testID="onboarding.notifications.goHomeButton" variant="ghost" onPress={() => finishSetup(false)} disabled={busy} />
        </Card>
      ) : null}

      {step > 0 && step < 4 ? (
        <Button title="Back" icon="arrow-back-outline" testID="onboarding.backButton" variant="ghost" onPress={() => setStep((current) => Math.max(0, current - 1))} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    paddingTop: spacing.lg
  },
  heroCard: {
    borderColor: colors.gold
  },
  tradeGrid: {
    gap: spacing.sm
  },
  tradeCard: {
    gap: spacing.xs,
    padding: spacing.sm
  },
  tradeSelected: {
    borderColor: colors.success,
    backgroundColor: "#F1F7F0"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  }
});
