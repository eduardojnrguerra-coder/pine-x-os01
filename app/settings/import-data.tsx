import { useMemo, useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Badge } from "@/src/components/Badge";
import { Button } from "@/src/components/Button";
import { Card } from "@/src/components/Card";
import { Field } from "@/src/components/Field";
import { HelpIcon } from "@/src/components/help/HelpIcon";
import { HelpLink } from "@/src/components/help/HelpLink";
import { OptionChip } from "@/src/components/OptionChip";
import { PineXAutomationPrompt } from "@/src/components/PineXAutomationPrompt";
import { Screen } from "@/src/components/Screen";
import { Text } from "@/src/components/Text";
import { extractRememberItemFromText } from "@/src/lib/ai/rememberSearch";
import { canUseImportAssistant, getPlanLimit } from "@/src/lib/billing/usageLimits";
import { analyseImportContent } from "@/src/lib/imports/analyseImport";
import { rowsToCustomers } from "@/src/lib/imports/importRecords";
import { detectSensitiveDocument, maskSensitiveText, privacySafeImportLog, textForSafeExtraction } from "@/src/lib/privacy/sensitiveDocuments";
import { useApp } from "@/src/state/AppContext";
import { colors, spacing } from "@/src/theme";
import { ImportAnalysis, ImportClientRow, ImportJobRow, ImportKind, SafeExtractionChoice, SensitiveDetectionResult } from "@/src/types/imports";
import { RememberDraft } from "@/src/types/remember";

const sample = "Johan 0731234567 geyser repair tomorrow 9am\nNaledi Mokoena, 0821234567, service call, Friday\nAisha Khan 0832223333";
const safeChoices: Array<{ id: SafeExtractionChoice; label: string; kind: ImportKind | "note" }> = [
  { id: "create_customer", label: "Create customer", kind: "clients" },
  { id: "create_job", label: "Create job", kind: "jobs" },
  { id: "save_private_note", label: "Save as private note", kind: "note" },
  { id: "extract_contact_details_only", label: "Extract contact details only", kind: "clients" },
  { id: "do_not_import", label: "Do not import", kind: "mixed" }
];

export default function ImportData() {
  const { state, addCustomer, addJob, updateSetupTask, addAIMemory, addRememberItem, incrementUsage } = useApp();
  const [text, setText] = useState(sample);
  const [fileName, setFileName] = useState("");
  const [kind, setKind] = useState<ImportKind>("mixed");
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [detection, setDetection] = useState<SensitiveDetectionResult | null>(null);
  const [safeChoice, setSafeChoice] = useState<SafeExtractionChoice>("extract_contact_details_only");
  const [privacyStep, setPrivacyStep] = useState<"idle" | "warning" | "choice" | "preview">("idle");
  const [privateNotePreview, setPrivateNotePreview] = useState("");
  const [rememberDraftRows, setRememberDraftRows] = useState<RememberDraft[]>([]);
  const totalRows = (analysis?.clientRows.length ?? 0) + (analysis?.jobRows.length ?? 0) + (analysis?.kind === "remember" ? rememberDraftRows.length : 0);
  const planImportLimit = getPlanLimit(state.currentPlan, "imports");
  const importLimit = state.currentPlan === "free" ? 10 : state.currentPlan === "starter" ? 100 : 500;
  const canImport = Boolean((analysis || privateNotePreview) && totalRows <= importLimit);

  const summary = useMemo(() => {
    const rows = [...(analysis?.clientRows ?? []), ...(analysis?.jobRows ?? [])];
    return {
      ready: rows.filter((row) => !row.skipped && !row.needsReview).length,
      duplicates: rows.filter((row) => row.duplicate).length,
      review: rows.filter((row) => row.needsReview).length
    };
  }, [analysis]);

  function setSafeAnalysis(result: ImportAnalysis, checkedDetection: SensitiveDetectionResult | null) {
    const cleaned = checkedDetection?.mayBeSensitive ? removePrivateDetails(result) : result;
    setAnalysis(cleaned);
    setPrivacyStep("preview");
    updateSetupTask("import_data", "started");
    if (cleaned.clientRows.length) updateSetupTask("clients", "started");
    if (cleaned.jobRows.length) updateSetupTask("current_jobs", "started");
  }

  function analyseSafely(targetText: string, requestedKind: ImportKind, checkedDetection: SensitiveDetectionResult | null) {
    const result = analyseImportContent({
      text: targetText,
      fileName,
      requestedKind,
      existingCustomers: state.customers
    });
    setPrivateNotePreview("");
    setRememberDraftRows(result.kind === "remember" ? extractRememberRows(targetText) : []);
    setSafeAnalysis(result, checkedDetection);
  }

  function analyse() {
    const checked = detectSensitiveDocument({ text, fileName });
    const importAllowed = canUseImportAssistant(state);
    setDetection(checked);
    privacySafeImportLog("checked_before_import", checked, { textLength: text.length });
    if (!importAllowed.allowed && kind === "mixed") {
      Alert.alert("Import assistant limited", importAllowed.reason);
    }
    if (checked.mayBeSensitive) {
      setAnalysis(null);
      setPrivateNotePreview("");
      setRememberDraftRows([]);
      setPrivacyStep("warning");
      updateSetupTask("import_data", "started");
      return;
    }
    analyseSafely(text, kind, checked);
  }

  function cancelSensitiveImport() {
    setPrivacyStep("idle");
    setDetection(null);
    setAnalysis(null);
    setPrivateNotePreview("");
    setRememberDraftRows([]);
    privacySafeImportLog("sensitive_import_cancelled", detection ?? detectSensitiveDocument({ text, fileName }));
  }

  function confirmSafeChoice() {
    if (!detection) return;
    privacySafeImportLog("sensitive_import_confirmed", detection, { choice: safeChoice });
    if (safeChoice === "do_not_import") {
      cancelSensitiveImport();
      return;
    }
    const choice = safeChoices.find((item) => item.id === safeChoice);
    const safeText = textForSafeExtraction(text, safeChoice);
    if (choice?.kind === "note") {
      setPrivateNotePreview(maskSensitiveText(safeText));
      setRememberDraftRows([]);
      setAnalysis(null);
      setPrivacyStep("preview");
      return;
    }
    analyseSafely(safeText, choice?.kind === "jobs" ? "jobs" : "clients", detection);
  }

  function updateClientRow(index: number, patch: Partial<ImportClientRow>) {
    setAnalysis((current) => current ? {
      ...current,
      clientRows: current.clientRows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row)
    } : current);
  }

  function updateJobRow(index: number, patch: Partial<ImportJobRow>) {
    setAnalysis((current) => current ? {
      ...current,
      jobRows: current.jobRows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row)
    } : current);
  }

  function removePrivateDetailsFromPreview() {
    setAnalysis((current) => current ? removePrivateDetails(current) : current);
    setPrivateNotePreview((current) => maskSensitiveText(current));
  }

  function updateRememberDraft(index: number, patch: Partial<RememberDraft>) {
    setRememberDraftRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  }

  function confirmImport() {
    if (privateNotePreview) {
      const noteToSave = maskSensitiveText(privateNotePreview);
      addAIMemory({
        type: "uploaded_document_summary",
        title: "Private import note",
        content: noteToSave,
        source: "privacy_safe_import",
        importance: 2,
        tags: ["private", "import"],
        isActive: true
      });
      updateSetupTask("import_data", "complete");
      Alert.alert("Private note saved", "Sensitive numbers were hidden before saving.");
      router.back();
      return;
    }
    if (!analysis) return;
    if (!canImport) {
      Alert.alert("Import limit", "Free allows importing up to 10 rows. Starter and Pro unlock bigger imports.");
      return;
    }

    if (analysis.kind === "remember") {
      const rowsToSave = rememberDraftRows.filter((row) => row.title.trim() || row.description.trim());
      rowsToSave.forEach((row) => addRememberItem({ ...row, source: "import", tags: row.tags ?? ["import"] }));
      incrementUsage("importsUsed");
      updateSetupTask("remember_book", "complete");
      updateSetupTask("import_data", "complete");
      Alert.alert("Import complete", `${rowsToSave.length} Remember Book item${rowsToSave.length === 1 ? "" : "s"} saved.`);
      router.back();
      return;
    }

    const analysisToSave = detection?.mayBeSensitive ? removePrivateDetails(analysis) : analysis;
    let clientsImported = 0;
    let jobsImported = 0;
    rowsToCustomers(analysisToSave.clientRows).forEach((customer) => {
      addCustomer(customer);
      clientsImported += 1;
    });

    analysisToSave.jobRows.filter((row) => !row.skipped && !row.needsReview).forEach((row) => {
      let customerId = state.customers.find((customer) => customer.name.toLowerCase() === row.customerName.toLowerCase())?.id;
      if (!customerId) {
        customerId = addCustomer({
          name: row.customerName || "Unknown customer",
          phone: row.customerPhone ?? "",
          whatsapp: row.customerPhone ?? "",
          email: "",
          address: row.address ?? "",
          notes: "Created during import."
        });
        clientsImported += 1;
      }
      addJob({
        customerId,
        customerName: row.customerName,
        customerPhone: row.customerPhone,
        title: row.jobTitle,
        description: row.description || row.jobTitle,
        dueDate: row.dueAt || row.scheduledAt || new Date().toISOString(),
        scheduledAt: row.scheduledAt || row.dueAt || new Date().toISOString(),
        dropOffTime: row.dropOffTime,
        estimatedCollectionTime: row.collectionTime,
        price: row.amount ?? 0,
        amount: row.amount ?? 0,
        status: row.status ?? "New",
        notes: row.notes ?? "Imported from list.",
        latestUpdate: row.latestUpdate ?? "Imported from file.",
        activityLog: [{ id: `a-${Date.now()}`, text: "Imported from file", createdAt: new Date().toISOString() }]
      });
      jobsImported += 1;
    });

    if (clientsImported) updateSetupTask("clients", "complete");
    if (jobsImported) updateSetupTask("current_jobs", "complete");
    incrementUsage("importsUsed");
    updateSetupTask("import_data", "complete");
    Alert.alert("Import complete", `${clientsImported} clients and ${jobsImported} jobs imported. ${summary.review} need review. ${summary.duplicates} possible duplicates.`);
    router.back();
  }

  return (
    <Screen>
      <Button title="Back" icon="arrow-back-outline" variant="ghost" size="small" onPress={() => router.back()} />
      <Text tone="label">Import Data</Text>
      <Text tone="headline">Let's bring in your clients.</Text>
        <Text tone="muted">Nothing is imported until you confirm.</Text>
      <Text tone="muted">Imports used this month: {state.monthlyUsage.importsUsed} / {planImportLimit === "unlimited" ? "unlimited" : planImportLimit}</Text>

      <Card>
        <View style={styles.helpRow}>
          <Text tone="title">What should Pocket OS look for?</Text>
          <HelpIcon articleId="csv_import" />
        </View>
        <View style={styles.importOptions}>
          <Button title="Import from Contacts" icon="people-outline" variant="secondary" size="normal" onPress={() => router.push("/settings/contacts-sync" as never)} />
          <Button title="Upload Excel/CSV" icon="document-attach-outline" variant="secondary" size="normal" onPress={() => Alert.alert("Upload coming next", "For now, paste CSV text below. Excel file picking can connect here with a preview first.")} />
          <Button title="Paste a list" icon="clipboard-outline" variant="secondary" size="normal" onPress={() => undefined} />
          <Button title="Add manually" icon="person-add-outline" variant="secondary" size="normal" onPress={() => router.push("/customers/add" as never)} />
        </View>
        <View style={styles.chips}>
          {(["mixed", "clients", "jobs", "invoices", "remember"] as ImportKind[]).map((item) => (
            <OptionChip key={item} label={item === "mixed" ? "Let Pocket OS suggest" : item[0].toUpperCase() + item.slice(1)} selected={kind === item} onPress={() => setKind(item)} />
          ))}
        </View>
      </Card>

      <Card>
        <Field label="File name (optional)" value={fileName} placeholder="clients.csv, id-photo.jpg, invoices.pdf" onChangeText={setFileName} />
        <HelpLink articleId="csv_import" label="What is a CSV file?" />
        <Field label="Paste a list or CSV" value={text} multiline onChangeText={setText} />
        <Button title="Check these before importing" icon="scan-outline" onPress={analyse} disabled={!text.trim()} />
        <Text tone="muted">CSV is supported now. Excel, PDFs, Word docs, screenshots, and OCR are coming soon.</Text>
      </Card>

      {detection?.mayBeSensitive && privacyStep === "warning" ? (
        <Card style={styles.warningCard}>
          <Text tone="title">Private information warning</Text>
          <Text>This looks like it may contain private personal information. Pocket OS will not analyse or import it unless you confirm what you want to do.</Text>
          <InfoRow label="Looks like" value={detection.contentType.replace(/_/g, " ")} />
          <InfoRow label="File type" value={detection.fileType} />
          <InfoRow label="Risk" value={detection.riskLevel} />
          <View style={styles.buttonRow}>
            <Button title="Cancel" icon="close-outline" variant="secondary" onPress={cancelSensitiveImport} style={styles.rowButton} />
            <Button title="Continue safely" icon="shield-checkmark-outline" onPress={() => setPrivacyStep("choice")} style={styles.rowButton} />
          </View>
        </Card>
      ) : null}

      {detection?.mayBeSensitive && privacyStep === "choice" ? (
        <Card style={styles.warningCard}>
          <Text tone="title">What do you want Pocket OS to extract?</Text>
          <Text tone="muted">Pocket OS will use only the minimum text needed and hide obvious ID, passport, licence, and bank numbers.</Text>
          <View style={styles.chips}>
            {safeChoices.map((choice) => (
              <OptionChip key={choice.id} label={choice.label} selected={safeChoice === choice.id} onPress={() => setSafeChoice(choice.id)} />
            ))}
          </View>
          <View style={styles.buttonRow}>
            <Button title="Cancel" icon="close-outline" variant="secondary" onPress={cancelSensitiveImport} style={styles.rowButton} />
            <Button title="Check safely" icon="scan-outline" onPress={confirmSafeChoice} style={styles.rowButton} />
          </View>
        </Card>
      ) : null}

      {analysis ? (
        <>
          <Card>
            <Text tone="title">Pocket OS found this information. Check before importing.</Text>
            <Text tone="muted">{totalRows} possible record{totalRows === 1 ? "" : "s"} found.</Text>
            <InfoRow label="Looks like" value={analysis.kind} />
            <InfoRow label="Ready" value={String(summary.ready)} />
            <InfoRow label="Needs review" value={String(summary.review)} />
            <InfoRow label="Possible duplicates" value={String(summary.duplicates)} />
            {detection?.mayBeSensitive ? <Button title="Remove private details" icon="backspace-outline" variant="secondary" size="normal" onPress={removePrivateDetailsFromPreview} /> : null}
            {totalRows > importLimit ? <Text tone="muted">Free imports up to 10 rows. Upgrade for bigger imports.</Text> : null}
          </Card>

          <Card>
            <Text tone="title">Preview</Text>
            {analysis.clientRows.slice(0, 8).map((row, index) => (
              <EditableClientRow key={`client-${index}`} row={row} index={index} onChange={updateClientRow} />
            ))}
            {analysis.jobRows.slice(0, 8).map((row, index) => (
              <EditableJobRow key={`job-${index}`} row={row} index={index} onChange={updateJobRow} />
            ))}
            {analysis.kind === "remember" ? rememberDraftRows.slice(0, 8).map((row, index) => (
              <EditableRememberRow key={`remember-${index}`} row={row} index={index} onChange={updateRememberDraft} />
            )) : null}
          </Card>

          <Button title={analysis.kind === "remember" ? "Save to Remember Book" : "Import now"} icon="checkmark-outline" variant="success" onPress={confirmImport} disabled={!canImport || (analysis.kind === "remember" ? !rememberDraftRows.length : !summary.ready)} />
        </>
      ) : null}

      {privateNotePreview ? (
        <>
          <Card>
            <Text tone="title">Pocket OS found this information. Check before importing.</Text>
            <Text tone="muted">This private note is masked. Raw OCR or full document text will not be saved.</Text>
            <Field label="Private note" value={privateNotePreview} multiline onChangeText={setPrivateNotePreview} />
            <Button title="Remove private details" icon="backspace-outline" variant="secondary" size="normal" onPress={removePrivateDetailsFromPreview} />
          </Card>
          <Button title="Save private note" icon="lock-closed-outline" variant="success" onPress={confirmImport} />
        </>
      ) : null}

      <Card style={styles.setupHelpCard}>
        <Text tone="label" style={styles.lightLabel}>Done-for-you setup</Text>
        <Text tone="title" style={styles.lightText}>Want us to clean and import this for you?</Text>
        <Text style={styles.lightText}>Send us your client/job list and we'll set it up for you. R999 setup service.</Text>
        <Button title="Request Setup Help" icon="mail-outline" variant="secondary" onPress={() => Linking.openURL("mailto:hello@pinexsystems.com?subject=Pocket%20OS%20setup%20help")} />
      </Card>

      <PineXAutomationPrompt
        title="Need help importing your old data?"
        copy="Pine X Systems can clean up spreadsheets, map columns, and build an import workflow for Pocket OS."
        locationInApp="Import Data"
        prefill="Need help importing my old data into Pocket OS."
        compact
      />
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

function cleanField(value?: string) {
  return maskSensitiveText(value ?? "").replace(/\[(ID number|bank details|passport\/licence number) hidden\]/g, "").trim();
}

function removePrivateDetails(analysis: ImportAnalysis): ImportAnalysis {
  return {
    ...analysis,
    clientRows: analysis.clientRows.map((row) => ({
      ...row,
      phone: cleanField(row.phone),
      email: row.email,
      address: undefined,
      notes: undefined,
      companyName: cleanField(row.companyName),
      tags: undefined
    })),
    jobRows: analysis.jobRows.map((row) => ({
      ...row,
      customerPhone: cleanField(row.customerPhone),
      description: cleanField(row.description) || row.jobTitle,
      address: undefined,
      notes: undefined,
      latestUpdate: undefined
    }))
  };
}

function extractRememberRows(text: string): RememberDraft[] {
  return text.split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 50)
    .map((line) => ({ ...extractRememberItemFromText(line), source: "import" }));
}

function EditableClientRow({ row, index, onChange }: { row: ImportClientRow; index: number; onChange: (index: number, patch: Partial<ImportClientRow>) => void }) {
  return (
    <View style={styles.previewRow}>
      <View style={styles.grow}>
        <Field label="Customer" value={row.customerName} onChangeText={(customerName) => onChange(index, { customerName })} />
        <Field label="Phone" value={row.phone} keyboardType="phone-pad" onChangeText={(phone) => onChange(index, { phone })} />
        <Field label="Email" value={row.email ?? ""} keyboardType="email-address" onChangeText={(email) => onChange(index, { email })} />
      </View>
      <Badge label={row.needsReview ? "Review" : row.duplicate ? "Duplicate?" : "Ready"} tone={row.needsReview || row.duplicate ? "warning" : "success"} />
    </View>
  );
}

function EditableJobRow({ row, index, onChange }: { row: ImportJobRow; index: number; onChange: (index: number, patch: Partial<ImportJobRow>) => void }) {
  return (
    <View style={styles.previewRow}>
      <View style={styles.grow}>
        <Field label="Job" value={row.jobTitle} onChangeText={(jobTitle) => onChange(index, { jobTitle })} />
        <Field label="Customer" value={row.customerName} onChangeText={(customerName) => onChange(index, { customerName })} />
        <Field label="Phone" value={row.customerPhone ?? ""} keyboardType="phone-pad" onChangeText={(customerPhone) => onChange(index, { customerPhone })} />
        <Text tone="muted">{row.scheduledAt ? new Date(row.scheduledAt).toLocaleDateString() : "No date"}</Text>
      </View>
      <Badge label={row.needsReview ? "Review" : row.duplicate ? "Duplicate?" : "Ready"} tone={row.needsReview || row.duplicate ? "warning" : "success"} />
    </View>
  );
}

function EditableRememberRow({ row, index, onChange }: { row: RememberDraft; index: number; onChange: (index: number, patch: Partial<RememberDraft>) => void }) {
  return (
    <View style={styles.previewRow}>
      <View style={styles.grow}>
        <Field label="Title" value={row.title} onChangeText={(title) => onChange(index, { title })} />
        <Field label="Notes" value={row.description} multiline onChangeText={(description) => onChange(index, { description })} />
        <Field label="Supplier" value={row.supplierName ?? ""} onChangeText={(supplierName) => onChange(index, { supplierName })} />
        <Field label="Price" value={String(row.price ?? row.costPrice ?? row.sellPrice ?? "")} keyboardType="numeric" onChangeText={(value) => onChange(index, { price: Number(value) || undefined })} />
      </View>
      <Badge label={row.type.replace("_", " ")} tone="neutral" />
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  importOptions: {
    gap: spacing.sm
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm
  },
  infoValue: {
    color: colors.ink,
    fontWeight: "900"
  },
  previewRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm
  },
  warningCard: {
    borderColor: colors.gold,
    backgroundColor: "#FFFCF7"
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  rowButton: {
    flex: 1
  },
  grow: {
    flex: 1
  },
  setupHelpCard: {
    backgroundColor: colors.ink,
    borderColor: colors.ink
  },
  lightLabel: {
    color: "#D8C38A"
  },
  lightText: {
    color: colors.surface
  },
  helpRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md
  }
});
