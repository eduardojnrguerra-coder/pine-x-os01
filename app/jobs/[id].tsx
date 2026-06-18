import { useEffect, useMemo, useState } from "react";
import { Alert, Image, Linking, Pressable, Share, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { getBusinessPack } from "@/src/businessPacks";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { buildJobShareMessage, createPortalToken, publicJobUrl } from "@/src/lib/customerPortal";
import { copyTextToClipboard } from "@/src/lib/clipboard";
import { removeCalendarEvent, updateCalendarEvent } from "@/src/lib/integrations/calendar";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { Job, JobChecklistItem } from "@/src/types";
import { formatDate, formatMoney } from "@/src/utils/format";

function cleanPhone(phone?: string) {
  return phone ? phone.replace(/[^\d]/g, "") : "";
}

function statusTone(status: Job["status"]) {
  if (status === "Paid" || status === "Completed") return "success";
  if (status === "Waiting" || status === "In Progress") return "warning";
  if (status === "Cancelled") return "danger";
  return "neutral";
}

function fallbackChecklist(job: Job): JobChecklistItem[] {
  return ["Confirm customer request", "Inspect issue", "Take before photo", "Complete work", "Take after photo", "Update customer", "Send invoice"].map((label, index) => ({
    id: `check-${index}`,
    label,
    done: job.status === "Completed" || job.status === "Paid" ? index < 5 : false
  }));
}

type PhotoKind = "before" | "during" | "after";

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, updateJobStatus, updateJob, saveCustomerPortalLink } = useApp();
  const [noteText, setNoteText] = useState("");
  const job = state.jobs.find((item) => item.id === id);
  const customer = state.customers.find((item) => item.id === job?.customerId);
  const asset = state.assets.find((item) => item.id === job?.assetId);
  const businessPack = getBusinessPack(state.profile.businessType);

  const checklist = useMemo(() => (job ? job.checklist?.length ? job.checklist : fallbackChecklist(job) : []), [job]);

  useEffect(() => {
    if (id) trackEvent("job_detail_opened", { screen: "job_detail", entityType: "job" }).catch(() => undefined);
  }, [id]);

  if (!job) {
    return (
      <Screen>
        <Text tone="headline">Job not found</Text>
        <Button title="Back" icon="arrow-back-outline" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const currentJob = job;
  const phone = cleanPhone(customer?.phone ?? currentJob.customerPhone);
  const [startLabel, dueLabel, completedLabel] = [businessPack.calendarLabels.start, businessPack.calendarLabels.due, businessPack.calendarLabels.completed];
  const latestUpdate =
    currentJob.latestUpdate ?? (currentJob.status === "Completed" ? "Job completed. Invoice still needs to be sent." : "Customer has not been updated yet.");
  const paymentStatus = currentJob.paymentStatus ?? (currentJob.status === "Paid" ? "Paid" : currentJob.status === "Completed" ? "Not invoiced" : "Not invoiced");
  const activity = currentJob.activityLog?.length
    ? currentJob.activityLog
    : [
        { id: "created", text: "Job created", createdAt: currentJob.createdAt ?? currentJob.dueDate },
        ...(currentJob.status === "Completed" ? [{ id: "completed", text: "Marked completed", createdAt: currentJob.completedAt ?? new Date().toISOString() }] : [])
      ];
  const linkedRememberItems = state.rememberItems.filter((item) => item.jobId === currentJob.id && item.userId === state.currentUser.id);

  function markDone() {
    updateJobStatus(currentJob.id, "Completed");
    trackEvent("job_marked_done", { screen: "job_detail", entityType: "job" }).catch(() => undefined);
    Alert.alert("Job done", "Send invoice now?", [
      { text: "Not now", style: "cancel" },
      { text: "Ask for review", onPress: () => router.push(`/review-request?jobId=${currentJob.id}&customerId=${currentJob.customerId}` as never) },
      { text: "Create invoice", onPress: () => router.push("/documents/create" as never) }
    ]);
  }

  function reopenJob() {
    updateJobStatus(currentJob.id, "In Progress");
  }

  function markPaid() {
    updateJob(currentJob.id, {
      status: "Paid",
      paymentStatus: "Paid",
      latestUpdate: "Payment received.",
      latestUpdateAt: new Date().toISOString(),
      latestUpdateBy: "You",
      activityLog: [...(currentJob.activityLog ?? []), { id: `a-${Date.now()}`, text: "Payment received", createdAt: new Date().toISOString() }]
    });
  }

  function addUpdate() {
    const now = new Date().toISOString();
    updateJob(currentJob.id, {
      latestUpdate: "Customer updated.",
      latestUpdateAt: now,
      latestUpdateBy: "You",
      activityLog: [...(currentJob.activityLog ?? []), { id: `a-${Date.now()}`, text: "Update added", createdAt: now }]
    });
    trackEvent("job_update_added", { screen: "job_detail", entityType: "job" }).catch(() => undefined);
  }

  async function updateLinkedCalendar() {
    if (!currentJob.calendarEventId) return;
    try {
      await updateCalendarEvent({ eventId: currentJob.calendarEventId, job: currentJob, customer });
      updateJob(currentJob.id, {
        calendarSyncStatus: "synced",
        lastCalendarSyncAt: new Date().toISOString()
      });
      Alert.alert("Calendar updated", "This job was updated in your phone calendar.");
    } catch {
      updateJob(currentJob.id, { calendarSyncStatus: "needs_review" });
      Alert.alert("Calendar needs review", "Pocket OS could not update the phone calendar. Your job is still saved here.");
    }
  }

  async function removeFromCalendar() {
    if (!currentJob.calendarEventId) return;
    try {
      await removeCalendarEvent(currentJob.calendarEventId);
      updateJob(currentJob.id, {
        calendarEventId: undefined,
        calendarSyncEnabled: false,
        calendarSyncStatus: "not_connected"
      });
      Alert.alert("Removed from Calendar", "The phone calendar event was removed.");
    } catch {
      Alert.alert("Could not remove event", "Open your phone calendar and remove it manually if needed.");
    }
  }

  function suggestCustomerUpdate() {
    const name = customer?.name ?? currentJob.customerName ?? "there";
    Alert.alert(
      "Send customer update?",
      `Hi ${name.split(" ")[0]}, quick update: your job is now ${currentJob.status.toLowerCase()}. I will keep you posted on the next step.`,
      [
        { text: "Not now", style: "cancel" },
        { text: "Mark updated", onPress: addUpdate }
      ]
    );
  }

  function toggleChecklist(item: JobChecklistItem) {
    updateJob(currentJob.id, {
      checklist: checklist.map((current) => current.id === item.id ? { ...current, done: !current.done } : current)
    });
  }

  function addNote() {
    if (!noteText.trim()) return;
    const now = new Date().toISOString();
    updateJob(currentJob.id, {
      internalNotes: [...(currentJob.internalNotes ?? []), { id: `n-${Date.now()}`, text: noteText.trim(), createdAt: now, createdBy: "You" }],
      activityLog: [...(currentJob.activityLog ?? []), { id: `a-${Date.now()}`, text: "Note added", createdAt: now }]
    });
    setNoteText("");
  }

  async function addPhoto(kind: PhotoKind) {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Gallery not allowed", "You can still use the job without photos. Allow photo access later if you want before and after pictures.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.75,
      allowsMultipleSelection: false
    });
    if (result.canceled || !result.assets.length) return;
    const uri = result.assets[0].uri;
    const currentPhotos = currentJob.photos ?? { before: [], during: [], after: [] };
    const nextPhotos = {
      ...currentPhotos,
      [kind]: [...(currentPhotos[kind] ?? []), uri]
    };
    updateJob(currentJob.id, {
      photos: nextPhotos,
      latestUpdate: `${kind === "before" ? "Before" : kind === "during" ? "During" : "After"} photo added.`,
      latestUpdateAt: new Date().toISOString(),
      activityLog: [...(currentJob.activityLog ?? []), { id: `a-${Date.now()}`, text: `${kind} photo added`, createdAt: new Date().toISOString() }]
    });
  }

  function rememberRoute(type: string, title: string, description: string, price?: number) {
    const params = new URLSearchParams({
      jobId: currentJob.id,
      customerId: currentJob.customerId,
      type,
      title,
      description
    });
    if (typeof price === "number" && price > 0) params.set("price", String(price));
    router.push(`/remember/add?${params.toString()}` as never);
  }

  function getOrCreateJobPortalLink() {
    const existing = state.customerPortalLinks.find((link) => link.jobId === currentJob.id && link.type === "job" && link.status === "active");
    if (existing) return existing;
    return saveCustomerPortalLink({
      customerId: currentJob.customerId,
      jobId: currentJob.id,
      type: "job",
      token: createPortalToken("job")
    });
  }

  function shareJobPortalLink() {
    const link = getOrCreateJobPortalLink();
    const message = buildJobShareMessage({ businessName: state.profile.businessName || state.publicBusinessProfile.businessName, job: currentJob, customer, token: link.token });
    Share.share({ message }).catch(() => undefined);
  }

  function copyJobPortalLink() {
    const link = getOrCreateJobPortalLink();
    copyTextToClipboard("Job link", publicJobUrl(link.token));
  }

  return (
    <Screen>
      <View style={styles.topBar}>
        <Button title="Back" icon="arrow-back-outline" testID="jobDetail.backButton" variant="ghost" size="small" onPress={() => router.back()} />
        <Badge label={currentJob.status} tone={statusTone(currentJob.status)} />
      </View>

      <View style={styles.header}>
        <Text tone="headline">{currentJob.title}</Text>
        <Text tone="title">{customer?.name ?? currentJob.customerName ?? "Customer"}</Text>
        {asset ? <Text tone="muted">{businessPack.assetLabel}: {asset.name}</Text> : null}
        <Text tone="muted">{formatDate(currentJob.dueDate)}</Text>
      </View>

      <Card style={styles.quickCard}>
        <Text tone="label" style={styles.lightLabel}>Next best action</Text>
        <Text tone="title" style={styles.lightText}>
          {currentJob.status === "Completed" ? "Job is done. Create invoice now." : paymentStatus === "Unpaid" ? "Invoice sent but not paid." : "Keep the customer updated."}
        </Text>
        <View style={styles.actions}>
          <Button title="Call" icon="call-outline" testID="jobDetail.callButton" variant="secondary" size="normal" onPress={() => phone ? Linking.openURL(`tel:${phone}`) : Alert.alert("No phone number", "Add a phone number for this customer.")} />
          <Button title="WhatsApp" icon="logo-whatsapp" testID="jobDetail.whatsappButton" variant="secondary" size="normal" onPress={() => phone ? Linking.openURL(`https://wa.me/${phone}`) : Alert.alert("No WhatsApp number", "Add a phone number for this customer.")} />
          {currentJob.status === "Completed" ? (
            <>
              <Button title="Create Invoice" icon="document-text-outline" testID="jobDetail.createInvoiceButton" onPress={() => router.push("/documents/create" as never)} />
              <Button title="Mark Paid" icon="checkmark-done-outline" testID="jobDetail.markPaidButton" variant="success" onPress={markPaid} />
              <Button title="Follow Up" icon="chatbubble-ellipses-outline" variant="secondary" onPress={() => Alert.alert("Follow up", "Send a customer follow-up from here next.")} />
            </>
          ) : currentJob.status === "Paid" ? (
            <Button title="Paid" icon="checkmark-circle-outline" variant="success" onPress={() => undefined} disabled />
          ) : (
            <>
              {currentJob.status !== "Waiting for Approval" ? <Button title="Waiting Approval" icon="time-outline" variant="secondary" onPress={() => updateJobStatus(currentJob.id, "Waiting for Approval")} /> : null}
              <Button title="Mark Done" icon="checkmark-outline" testID="jobDetail.markDoneButton" variant="success" onPress={markDone} />
            </>
          )}
          {currentJob.status === "Completed" ? <Button title="Reopen Job" icon="refresh-outline" variant="ghost" onPress={reopenJob} /> : null}
        </View>
      </Card>

      {(currentJob.status === "Completed" && !currentJob.invoiceId) || currentJob.latestUpdate !== "Customer updated." ? (
        <Card>
          <Text tone="label">Smart suggestion</Text>
          {currentJob.status === "Completed" && !currentJob.invoiceId ? (
            <>
              <Text tone="title">This job is completed. Create invoice now?</Text>
              <Text tone="muted">Home will keep showing this until the job is invoiced or paid.</Text>
              <Button title="Create Invoice" icon="receipt-outline" testID="jobDetail.smartCreateInvoiceButton" onPress={() => router.push("/documents/create" as never)} />
            </>
          ) : currentJob.status === "Waiting for Approval" ? (
            <>
              <Text tone="title">This job is waiting for customer approval.</Text>
              <Text tone="muted">Follow up before the job gets stuck.</Text>
              <Button title="Draft approval follow-up" icon="logo-whatsapp" variant="secondary" onPress={suggestCustomerUpdate} />
            </>
          ) : (
            <>
              <Text tone="title">Customer has not been updated since status changed.</Text>
              <Text tone="muted">Pocket OS can draft a short update so the customer is not left wondering.</Text>
              <Button title="Send customer update?" icon="logo-whatsapp" variant="secondary" onPress={suggestCustomerUpdate} />
            </>
          )}
        </Card>
      ) : null}

      <Card>
        <Text tone="title">{state.profile.businessType === "Mechanic" ? "Workshop Timing" : "Job Timing"}</Text>
        <InfoRow label={startLabel} value={formatDate(currentJob.dropOffTime ?? currentJob.arrivalTime ?? currentJob.scheduledAt ?? currentJob.dueDate)} />
        <InfoRow label={dueLabel} value={formatDate(currentJob.estimatedCollectionTime ?? currentJob.estimatedCompletionTime ?? currentJob.dueDate)} />
        <InfoRow label={completedLabel} value={currentJob.completedAt ? formatDate(currentJob.completedAt) : "Not yet"} />
      </Card>

      <Card>
        <Text tone="title">{businessPack.jobLabel} Stage</Text>
        <View style={styles.stageChips}>
          {businessPack.jobStages.map((stage) => (
            <Button key={stage} title={stage} icon={currentJob.status === stage ? "checkmark-circle-outline" : "ellipse-outline"} size="small" variant={currentJob.status === stage ? "success" : "secondary"} onPress={() => updateJobStatus(currentJob.id, stage)} />
          ))}
        </View>
      </Card>

      {asset ? (
        <Card>
          <Text tone="title">{businessPack.assetLabel}</Text>
          <InfoRow label="Name" value={asset.name} />
          {asset.make || asset.model ? <InfoRow label="Make/model" value={[asset.make, asset.model, asset.year].filter(Boolean).join(" ")} /> : null}
          {asset.registrationNumber ? <InfoRow label="Registration" value={asset.registrationNumber} /> : null}
          {asset.vin ? <InfoRow label="VIN" value={asset.vin} /> : null}
          {asset.mileage || currentJob.mileageIn ? <InfoRow label="Mileage" value={currentJob.mileageIn || asset.mileage || ""} /> : null}
          {asset.serviceHistory ? <InfoRow label="Service history" value={asset.serviceHistory} /> : null}
        </Card>
      ) : null}

      <Card>
        <Text tone="title">Latest Update</Text>
        <Text>{latestUpdate}</Text>
        <Text tone="muted">{currentJob.latestUpdateAt ? formatDate(currentJob.latestUpdateAt) : "No time yet"} - {currentJob.latestUpdateBy ?? "You"}</Text>
        <Button title="Add Update" icon="add-circle-outline" testID="jobDetail.addUpdateButton" variant="secondary" onPress={addUpdate} />
      </Card>

      <Card>
        <Text tone="title">Customer Request</Text>
        <Text>{currentJob.description || "No request written yet."}</Text>
        {currentJob.customerComplaint ? <InfoRow label="Complaint" value={currentJob.customerComplaint} /> : null}
        {currentJob.diagnosis ? <InfoRow label="Diagnosis" value={currentJob.diagnosis} /> : null}
        {currentJob.workRequired ? <InfoRow label="Work required" value={currentJob.workRequired} /> : null}
        {currentJob.partsRequired ? <InfoRow label="Parts required" value={currentJob.partsRequired} /> : null}
        {currentJob.partsUsed ? <InfoRow label="Parts used" value={currentJob.partsUsed} /> : null}
        {currentJob.labour ? <InfoRow label="Labour" value={currentJob.labour} /> : null}
        {currentJob.technicianNotes ? <InfoRow label="Technician notes" value={currentJob.technicianNotes} /> : null}
        <Button title="Edit Request" icon="create-outline" variant="secondary" onPress={() => Alert.alert("Edit request", "Editing text inline can be added next.")} />
      </Card>

      <Card>
        <Text tone="title">Job Checklist</Text>
        <Text tone="muted">Simple steps so nothing gets missed.</Text>
        {checklist.map((item) => (
          <Pressable key={item.id} testID="jobDetail.checklistItem" onPress={() => toggleChecklist(item)} style={styles.checkRow}>
            <View style={[styles.checkBox, item.done && styles.checkBoxDone]}>
              <Text style={styles.checkMark}>{item.done ? "OK" : ""}</Text>
            </View>
            <Text style={styles.checkText}>{item.label}</Text>
          </Pressable>
        ))}
      </Card>

      <Card>
        <Text tone="title">Job Requirements</Text>
        <InfoRow label="Parts/materials" value={currentJob.requirements || "Add parts or materials if needed."} />
        {state.profile.businessType === "Mechanic" ? <InfoRow label="Mileage in/out" value={[currentJob.mileageIn || "Not set", currentJob.mileageOut || "Not set"].join(" / ")} /> : null}
        <InfoRow label="Approval" value={currentJob.customerApprovalStatus ?? "Not needed"} />
        <InfoRow label="Special notes" value={currentJob.notes || "No special notes yet."} />
        <InfoRow label="Amount" value={formatMoney(currentJob.amount ?? currentJob.price ?? 0)} />
      </Card>

      <Card>
        <Text tone="title">Remember from this job</Text>
        <Text tone="muted">Save useful parts, supplier details, notes, and prices so you can find them later.</Text>
        <View style={styles.actions}>
          <Button title="Save parts used" icon="construct-outline" variant="secondary" onPress={() => rememberRoute("part", currentJob.partsUsed || currentJob.partsRequired || currentJob.requirements || currentJob.title, currentJob.partsUsed || currentJob.partsRequired || currentJob.description, currentJob.amount ?? currentJob.price)} />
          <Button title="Save what was done" icon="bookmark-outline" variant="secondary" onPress={() => rememberRoute("job_note", currentJob.title, currentJob.latestUpdate ?? currentJob.description)} />
          <Button title="Save price charged" icon="cash-outline" variant="secondary" onPress={() => rememberRoute("price", currentJob.title, `Price charged for ${currentJob.title}`, currentJob.amount ?? currentJob.price)} />
          <Button title="Save supplier info" icon="business-outline" variant="secondary" onPress={() => rememberRoute("supplier", "", `Supplier used on ${currentJob.title}`)} />
          <Button title="Save warranty note" icon="shield-checkmark-outline" variant="secondary" onPress={() => rememberRoute("warranty", currentJob.title, `Warranty note for ${asset?.name ?? currentJob.title}`)} />
        </View>
        {linkedRememberItems.length ? (
          linkedRememberItems.map((item) => (
            <View key={item.id} style={styles.rememberRow}>
              <View style={styles.grow}>
                <Text>{item.title}</Text>
                <Text tone="muted">{item.description || item.type.replace("_", " ")}</Text>
              </View>
              <Badge label={item.type.replace("_", " ")} tone="neutral" />
            </View>
          ))
        ) : (
          <Text tone="muted">No Remember Book items linked to this job yet.</Text>
        )}
      </Card>

      <Card>
        <Text tone="title">Notes</Text>
        {(currentJob.internalNotes ?? []).length ? (
          currentJob.internalNotes?.map((note) => (
            <View key={note.id} style={styles.note}>
              <Text>{note.text}</Text>
              <Text tone="muted">{formatDate(note.createdAt)} - {note.createdBy}</Text>
            </View>
          ))
        ) : (
          <Text tone="muted">No notes yet. Add one if something changes.</Text>
        )}
        <Field testID="jobDetail.noteInput" label="Add note" value={noteText} onChangeText={setNoteText} />
        <Button title="Add Note" icon="add-outline" testID="jobDetail.addNoteButton" variant="secondary" onPress={addNote} />
      </Card>

      <Card>
        <Text tone="title">Photos</Text>
        <PhotoSlot title="Before photos" button="Add before photo" photos={currentJob.photos?.before ?? []} onAdd={() => addPhoto("before")} />
        <PhotoSlot title="During photos" button="Add during photo" photos={currentJob.photos?.during ?? []} onAdd={() => addPhoto("during")} />
        <PhotoSlot title="After photos" button="Add after photo" photos={currentJob.photos?.after ?? []} onAdd={() => addPhoto("after")} />
      </Card>

      <Card>
        <Text tone="title">Money Status</Text>
        <InfoRow label="Quote" value={currentJob.quoteId ? "Quote linked" : "No quote yet"} />
        <InfoRow label="Invoice" value={currentJob.invoiceId ? "Invoice linked" : currentJob.status === "Completed" ? "Job is done. Create invoice now." : "No invoice yet"} />
        <InfoRow label="Payment" value={paymentStatus} />
        <InfoRow label="Amount" value={formatMoney(currentJob.amount ?? currentJob.price ?? 0)} />
        <InfoRow label="Calendar" value={currentJob.calendarEventId ? "Linked to phone calendar" : "Not linked"} />
        <InfoRow label="Approval link" value={currentJob.customerApprovalLink ?? "Placeholder ready"} />
        <InfoRow label="Payment link" value={currentJob.invoicePaymentLink ?? "Placeholder ready"} />
        <View style={styles.actions}>
          <Button title="Create Quote" icon="document-outline" variant="secondary" onPress={() => router.push("/documents/create" as never)} />
          <Button title="Create Invoice" icon="receipt-outline" onPress={() => router.push("/documents/create" as never)} />
          {paymentStatus !== "Paid" ? <Button title="Send Payment Reminder" icon="notifications-outline" variant="secondary" onPress={() => Alert.alert("Payment reminder", "Payment reminders can be connected here.")} /> : null}
          {currentJob.calendarEventId ? (
            <>
              <Button title="Open in Calendar" icon="calendar-outline" variant="secondary" onPress={() => Alert.alert("Open Calendar", "Open your phone Calendar app and search for this job title.")} />
              <Button title="Update Calendar" icon="refresh-outline" variant="secondary" onPress={updateLinkedCalendar} />
              {currentJob.status === "Cancelled" ? <Button title="Remove from Calendar" icon="trash-outline" variant="danger" onPress={removeFromCalendar} /> : null}
            </>
          ) : <Button title="Add to Calendar" icon="calendar-outline" variant="secondary" onPress={() => router.push("/settings/calendar-sync" as never)} />}
        </View>
      </Card>

      <Card>
        <Text tone="title">Customer View</Text>
        <Text tone="muted">Preview or share the customer-facing job page. Internal notes and private job notes are hidden.</Text>
        <Button title="Preview Customer View" icon="eye-outline" onPress={() => router.push(`/portal/job/${currentJob.id}` as never)} />
        <Button title="Share Job Link" icon="share-outline" variant="secondary" onPress={shareJobPortalLink} />
        <Button title="Copy Job Link" icon="copy-outline" variant="secondary" onPress={copyJobPortalLink} />
      </Card>

      <PineXAutomationPrompt
        title="Request custom job automation"
        copy="If this job needs recurring updates, reminders, approvals, or customer messages, Pine X Systems can build it around the way you work."
        locationInApp="Job Detail"
        prefill={`Need this workflow automated for job: ${currentJob.title}`}
        compact
      />

      <Card>
        <Text tone="title">Activity Timeline</Text>
        {activity.map((item) => (
          <View key={item.id} style={styles.timelineRow}>
            <View style={styles.timelineDot} />
            <View style={styles.grow}>
              <Text>{item.text}</Text>
              <Text tone="muted">{formatDate(item.createdAt)}</Text>
            </View>
          </View>
        ))}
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

function PhotoSlot({ title, button, photos, onAdd }: { title: string; button: string; photos: string[]; onAdd: () => void }) {
  return (
    <View style={styles.photoSlot}>
      <Text>{title}</Text>
      {photos.length ? (
        <View style={styles.photoGrid}>
          {photos.map((uri) => <Image key={uri} source={{ uri }} style={styles.photoThumb} />)}
        </View>
      ) : <Text tone="muted">No photos yet.</Text>}
      <Button title={button} icon="camera-outline" variant="secondary" size="normal" onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm
  },
  header: {
    gap: spacing.xs
  },
  grow: {
    flex: 1
  },
  quickCard: {
    backgroundColor: "#161A18",
    borderColor: "#161A18"
  },
  lightLabel: {
    color: "#D8C38A"
  },
  lightText: {
    color: colors.surface
  },
  actions: {
    gap: spacing.sm
  },
  stageChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  infoRow: {
    gap: spacing.xs,
    paddingVertical: spacing.xs
  },
  infoValue: {
    fontWeight: "800"
  },
  checkRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm
  },
  checkBox: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  checkBoxDone: {
    borderColor: colors.success,
    backgroundColor: colors.success
  },
  checkMark: {
    color: colors.surface,
    fontWeight: "900"
  },
  checkText: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    fontWeight: "600"
  },
  note: {
    gap: spacing.xs,
    borderRadius: 8,
    padding: spacing.sm,
    backgroundColor: colors.background
  },
  photoSlot: {
    gap: spacing.sm,
    borderRadius: 8,
    padding: spacing.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    backgroundColor: colors.background
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  photoThumb: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: colors.soft
  },
  timelineRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: spacing.xs
  },
  timelineDot: {
    width: 10,
    height: 10,
    marginTop: 7,
    borderRadius: 5,
    backgroundColor: colors.gold
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  }
});
