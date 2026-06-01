import { useEffect, useState } from "react";
import { router } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { Alert, StyleSheet, Switch, View } from "react-native";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { OptionChip } from "@/src/components/OptionChip";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { UpgradeModal } from "@/src/components/UpgradeModal";
import { checklistForJob, getBusinessPack } from "@/src/businessPacks";
import { getDueDate, getTradeConfig } from "@/src/data/tradeTemplates";
import { completeFlowTimer, startFlowTimer, trackEvent } from "@/src/lib/analytics/analytics";
import { addJobToCalendar, calendarNeedsDevelopmentBuild } from "@/src/lib/integrations/calendar";
import { canCreateJob } from "@/src/lib/billing/usageLimits";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";

type DateChoice = "Now" | "Today" | "Tomorrow" | "Pick date" | "Open calendar";
const dateChoices: DateChoice[] = ["Now", "Today", "Tomorrow", "Pick date", "Open calendar"];

export default function AddJob() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { state, addCustomer, addAsset, addJob, updateJob, setCurrentPlan, saveStatus } = useApp();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [addToCalendar, setAddToCalendar] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(state.customers[0]?.id ?? "");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [title, setTitle] = useState("");
  const [dateChoice, setDateChoice] = useState<DateChoice>(params.date ? "Pick date" : "Today");
  const [customDate, setCustomDate] = useState(params.date ?? "");
  const [showMore, setShowMore] = useState(false);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [price, setPrice] = useState("");
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [assetName, setAssetName] = useState("");
  const [assetMake, setAssetMake] = useState("");
  const [assetModel, setAssetModel] = useState("");
  const [assetYear, setAssetYear] = useState("");
  const [assetRegistration, setAssetRegistration] = useState("");
  const [assetVin, setAssetVin] = useState("");
  const [assetMileage, setAssetMileage] = useState("");
  const [customerComplaint, setCustomerComplaint] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [workRequired, setWorkRequired] = useState("");
  const [partsRequired, setPartsRequired] = useState("");
  const [labour, setLabour] = useState("");
  const [technicianNotes, setTechnicianNotes] = useState("");
  const tradeConfig = getTradeConfig(state.profile.businessType);
  const businessPack = getBusinessPack(state.profile.businessType);
  const canSave = Boolean(selectedCustomerId || customerName.trim()) && Boolean(title.trim());
  const chosenCustomer = state.customers.find((customer) => customer.id === selectedCustomerId);
  const customerAssets = state.assets.filter((asset) => asset.customerId === selectedCustomerId);

  useEffect(() => {
    trackEvent("quick_job_opened", { screen: "jobs/add" }).catch(() => undefined);
    startFlowTimer("time_to_quick_job_created").catch(() => undefined);
  }, []);

  useEffect(() => {
    if (saved) {
      const timer = setTimeout(() => router.replace("/(tabs)"), 700);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [saved]);

  function dueDate() {
    if (dateChoice === "Pick date" && customDate.trim()) {
      const parsed = new Date(customDate);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString();
      }
      Alert.alert("Check the date", "Use a date like 2026-05-28, or choose Today/Tomorrow.");
    }
    if (dateChoice === "Open calendar") {
      router.push("/(tabs)/jobs" as never);
      return new Date().toISOString();
    }
    return getDueDate(dateChoice);
  }

  async function save() {
    if (!canSave) {
      Alert.alert("Almost there", "Add a customer and choose what needs to be done.");
      return;
    }

    const allowed = canCreateJob(state);
    if (!allowed.allowed) {
      setUpgradeOpen(true);
      Alert.alert("Upgrade when ready", allowed.reason);
      return;
    }

    let customerId = selectedCustomerId;
    if (!customerId) {
      customerId = addCustomer({
        name: customerName.trim(),
        phone: customerPhone,
        whatsapp: customerPhone,
        email: "",
        address,
        notes: "Created from quick job."
      });
    }

    let assetId = selectedAssetId;
    if (!assetId && assetName.trim()) {
      assetId = addAsset({
        customerId,
        type: businessPack.assetLabel,
        name: assetName.trim(),
        make: assetMake.trim() || undefined,
        model: assetModel.trim() || undefined,
        year: assetYear.trim() || undefined,
        registrationNumber: assetRegistration.trim() || undefined,
        vin: assetVin.trim() || undefined,
        mileage: assetMileage.trim() || undefined,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined
      });
    }

    const jobDueDate = dueDate();
    const jobId = addJob({
      customerId,
      assetId: assetId || undefined,
      customerName: chosenCustomer?.name ?? customerName.trim(),
      customerPhone,
      title: title.trim(),
      jobType: title.trim(),
      description: title.trim(),
      dueDate: jobDueDate,
      scheduledAt: jobDueDate,
      dropOffTime: state.profile.businessType === "Mechanic" ? jobDueDate : undefined,
      estimatedCollectionTime: state.profile.businessType === "Mechanic" ? jobDueDate : undefined,
      price: Number(price) || 0,
      status: businessPack.jobStages[0] ?? "New",
      notes,
      mileageIn: assetMileage,
      customerComplaint,
      diagnosis,
      workRequired,
      partsRequired,
      labour,
      technicianNotes,
      customerApprovalStatus: "Not needed",
      checklist: checklistForJob(state.profile.businessType, title.trim()),
      customerApprovalLink: "Customer approval link placeholder",
      quoteApprovalStatus: "Not sent",
      jobUpdateLink: "Job update link placeholder",
      invoicePaymentLink: "Invoice payment link placeholder",
      reviewRequestLink: "Review request link placeholder",
      reminderDate: undefined,
      calendarSyncEnabled: addToCalendar,
      calendarSyncStatus: addToCalendar ? "needs_review" : "not_connected"
    });
    if (addToCalendar && state.calendarSync.selectedCalendarId) {
      try {
        const eventId = await addJobToCalendar({
          calendarId: state.calendarSync.selectedCalendarId,
          job: {
            id: jobId,
            customerId,
            customerName: chosenCustomer?.name ?? customerName.trim(),
            customerPhone,
            title: title.trim(),
            description: title.trim(),
            dueDate: jobDueDate,
            scheduledAt: jobDueDate,
            price: Number(price) || 0,
            status: "New",
            notes
          },
          customer: chosenCustomer
        });
        updateJob(jobId, {
          calendarEventId: eventId,
          calendarSyncStatus: "synced",
          lastCalendarSyncAt: new Date().toISOString()
        });
      } catch {
        updateJob(jobId, { calendarSyncStatus: "failed" });
        Alert.alert("Job saved", calendarNeedsDevelopmentBuild() ? "Calendar Sync needs a development build. Your job is saved in Pocket OS." : "Calendar permission was denied or unavailable. Your job is saved in Pocket OS.");
      }
    }
    trackEvent("quick_job_created", { screen: "jobs/add", entityType: "job" }).catch(() => undefined);
    completeFlowTimer("time_to_quick_job_created").catch(() => undefined);
    setSaved(true);
  }

  if (saved) {
    return (
      <Screen>
        <Card style={styles.successCard}>
          <Text tone="headline" style={styles.successText}>Job saved</Text>
          <Text style={styles.successText}>{saveStatus === "saving" ? "Saving..." : "Saved on this phone"}</Text>
          <Button title="Go to Home" icon="home-outline" testID="quickJob.success.homeButton" variant="secondary" onPress={() => router.replace("/(tabs)")} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" testID="quickJob.backButton" variant="ghost" size="small" onPress={() => router.back()} />
        <Text tone="muted">{saveStatus === "saving" ? "Saving..." : saveStatus === "error" ? "Could not save. Try again." : "Saved on this phone"}</Text>
      </View>
      <Text tone="headline">New Job</Text>
      <Card style={styles.quickSummary}>
        <Text tone="label" style={styles.summaryLabel}>Ready to save</Text>
        <Text style={styles.summaryText}>{chosenCustomer?.name || customerName || "Add customer"} - {title || "Choose job"}</Text>
        <Text style={styles.summaryText}>{dateChoice}</Text>
      </Card>

      <Card>
        <StepTitle number="1" title="Customer" />
        {state.customers.length ? (
          <View style={styles.chips}>
            {state.customers.slice(0, 5).map((customer) => (
              <OptionChip
                key={customer.id}
                label={customer.name}
                selected={selectedCustomerId === customer.id}
                testID={`quickJob.customer.${customer.id}`}
                onPress={() => {
                  setSelectedCustomerId(customer.id);
                  setCustomerName("");
                  setCustomerPhone("");
                }}
              />
            ))}
          </View>
        ) : (
          <Text tone="muted">First customer? Just add a name.</Text>
        )}
        <Field testID="quickJob.customerNameInput" label="Name" placeholder="Customer name" value={customerName} onChangeText={(value) => {
          setCustomerName(value);
          setSelectedCustomerId("");
        }} />
        <Field testID="quickJob.customerPhoneInput" label="Phone (optional)" placeholder="082..." value={customerPhone} keyboardType="phone-pad" onChangeText={setCustomerPhone} />
      </Card>

      <Card>
        <StepTitle number="2" title={businessPack.jobLabel} />
        <View style={styles.chips}>
          {tradeConfig.templates.map((template) => (
            <OptionChip key={template} testID={`quickJob.template.${template.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} label={template} selected={title === template} onPress={() => setTitle(template)} />
          ))}
        </View>
        <Field testID="quickJob.titleInput" label="Other job" placeholder="Type only if needed" value={title} onChangeText={setTitle} />
      </Card>

      <Card>
        <StepTitle number="3" title={businessPack.assetLabel} />
        {customerAssets.length ? (
          <View style={styles.chips}>
            {customerAssets.slice(0, 6).map((asset) => (
              <OptionChip key={asset.id} label={asset.name} selected={selectedAssetId === asset.id} onPress={() => setSelectedAssetId(asset.id)} />
            ))}
          </View>
        ) : <Text tone="muted">Add a {businessPack.assetLabel.toLowerCase()} now or skip it.</Text>}
        <Field label={`${businessPack.assetLabel} name`} placeholder={state.profile.businessType === "Mechanic" ? "VW Polo" : businessPack.assetLabel} value={assetName} onChangeText={(value) => {
          setAssetName(value);
          setSelectedAssetId("");
        }} />
        {state.profile.businessType === "Mechanic" ? (
          <>
            <View style={styles.twoColumn}>
              <Field label="Make" value={assetMake} onChangeText={setAssetMake} />
              <Field label="Model" value={assetModel} onChangeText={setAssetModel} />
            </View>
            <View style={styles.twoColumn}>
              <Field label="Year" value={assetYear} keyboardType="numeric" onChangeText={setAssetYear} />
              <Field label="Registration" value={assetRegistration} autoCapitalize="characters" onChangeText={setAssetRegistration} />
            </View>
            <Field label="VIN optional" value={assetVin} autoCapitalize="characters" onChangeText={setAssetVin} />
            <Field label="Mileage in" value={assetMileage} keyboardType="numeric" onChangeText={setAssetMileage} />
          </>
        ) : null}
      </Card>

      <Card>
        <StepTitle number="4" title="When" />
        <View style={styles.chips}>
          {dateChoices.map((choice) => (
            <OptionChip key={choice} testID={`quickJob.date.${choice.toLowerCase().replace(/\s+/g, "-")}`} label={choice} selected={dateChoice === choice} onPress={() => {
              if (choice === "Open calendar") {
                router.push("/(tabs)/jobs" as never);
                return;
              }
              setDateChoice(choice);
            }} />
          ))}
        </View>
        {dateChoice === "Pick date" ? <Field testID="quickJob.customDateInput" label="Date" value={customDate} placeholder="2026-05-28" onChangeText={setCustomDate} /> : null}
      </Card>

      {(dateChoice === "Pick date" || dateChoice === "Today" || dateChoice === "Tomorrow") ? (
        <Card>
          <View style={styles.toggle}>
            <View style={styles.grow}>
              <Text>Add this job to your phone calendar?</Text>
              <Text tone="muted">{state.calendarSync.status === "connected" ? "Pocket OS will add this as a job event." : "Connect Calendar once and Pocket OS can add future jobs automatically."}</Text>
            </View>
            <Switch value={addToCalendar} onValueChange={setAddToCalendar} />
          </View>
          {state.calendarSync.status !== "connected" ? <Button title="Connect Calendar" icon="calendar-outline" variant="secondary" onPress={() => router.push("/settings/calendar-sync" as never)} /> : null}
        </Card>
      ) : null}

      <View style={styles.saveBar}>
        <Button title="Save job" icon="checkmark-outline" testID="quickJob.saveButton" onPress={save} disabled={!canSave} />
        {!canSave ? <Text tone="muted">Need customer + job type.</Text> : null}
      </View>
      <Button title={showMore ? "Hide details" : "More details"} icon="add-outline" testID="quickJob.moreDetailsButton" variant="secondary" size="normal" onPress={() => setShowMore((current) => !current)} />

      {showMore ? (
        <Card>
          <Text tone="title">More details</Text>
          {state.profile.businessType === "Mechanic" ? (
            <>
              <Field label="Customer complaint" value={customerComplaint} multiline onChangeText={setCustomerComplaint} />
              <Field label="Diagnosis" value={diagnosis} multiline onChangeText={setDiagnosis} />
              <Field label="Work required" value={workRequired} multiline onChangeText={setWorkRequired} />
              <Field label="Parts required" value={partsRequired} multiline onChangeText={setPartsRequired} />
              <Field label="Labour" value={labour} onChangeText={setLabour} />
              <Field label="Technician notes" value={technicianNotes} multiline onChangeText={setTechnicianNotes} />
            </>
          ) : null}
          <Field testID="quickJob.addressInput" label="Address" value={address} onChangeText={setAddress} />
          <Field testID="quickJob.notesInput" label="Notes" value={notes} multiline onChangeText={setNotes} />
          <Field testID="quickJob.priceInput" label="Price" value={price} keyboardType="numeric" onChangeText={setPrice} />
          <View style={styles.placeholder}>
            <Text tone="muted">Photo, reminder, and quote can be added later.</Text>
          </View>
        </Card>
      ) : null}

      <UpgradeModal
        visible={upgradeOpen}
        requiredPlan="starter"
        title="Free includes 5 jobs"
        message="Starter unlocks unlimited jobs and the reminders that help you keep work moving."
        onClose={() => setUpgradeOpen(false)}
        onStartTrial={() => {
          setCurrentPlan("pro");
          setUpgradeOpen(false);
        }}
        onUnlockPlan={() => {
          setCurrentPlan("starter");
          setUpgradeOpen(false);
        }}
      />
    </Screen>
  );
}

function StepTitle({ number, title }: { number: string; title: string }) {
  return (
    <View style={styles.stepTitle}>
      <View style={styles.stepCircle}>
        <Text style={styles.stepNumber}>{number}</Text>
      </View>
      <Text tone="title">{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  quickSummary: {
    backgroundColor: colors.ink,
    borderColor: colors.ink
  },
  summaryLabel: {
    color: "#D8C38A"
  },
  summaryText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "800"
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  saveBar: {
    gap: spacing.xs
  },
  grow: {
    flex: 1
  },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  stepTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  stepCircle: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colors.forest
  },
  stepNumber: {
    color: colors.surface,
    fontWeight: "900"
  },
  placeholder: {
    minHeight: 74,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border
  },
  twoColumn: {
    flexDirection: "row",
    gap: spacing.sm
  },
  successCard: {
    marginTop: spacing.xl,
    backgroundColor: colors.success,
    borderColor: colors.success
  },
  successText: {
    color: colors.surface
  }
});
