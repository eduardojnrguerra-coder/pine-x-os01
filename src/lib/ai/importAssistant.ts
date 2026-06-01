import { analyseImportContent } from "@/src/lib/imports/analyseImport";
import { suggestColumnMapping as suggestDeterministicColumnMapping } from "@/src/lib/imports/mapColumns";
import { getBusinessAIProvider } from "@/src/lib/ai/providers";
import { detectSensitiveDocument, maskSensitiveText, textForSafeExtraction } from "@/src/lib/privacy/sensitiveDocuments";
import { Customer } from "@/src/types";
import { ImportKind, SafeExtractionChoice } from "@/src/types/imports";

export function classifyImportContent(text: string) {
  const detection = detectSensitiveDocument({ text });
  if (detection.mayBeSensitive) return "mixed";
  return analyseImportContent({ text, requestedKind: "mixed", existingCustomers: [] }).kind;
}

export function classifySensitiveImportContent(text: string) {
  return detectSensitiveDocument({ text });
}

export function suggestColumnMapping(columns: string[]) {
  return suggestDeterministicColumnMapping(columns);
}

export async function classifyImportContentWithProvider(text: string) {
  const detection = detectSensitiveDocument({ text });
  if (detection.mayBeSensitive) return "mixed" as ImportKind;
  return getBusinessAIProvider().classifyImportContent({ text });
}

export async function suggestColumnMappingWithProvider(columns: string[]) {
  return getBusinessAIProvider().suggestImportColumnMapping({ columns });
}

export function extractClientsFromText(text: string, existingCustomers: Customer[] = []) {
  const detection = detectSensitiveDocument({ text });
  const safeText = detection.mayBeSensitive ? textForSafeExtraction(text, "extract_contact_details_only") : text;
  return analyseImportContent({ text: safeText, requestedKind: "clients", existingCustomers }).clientRows;
}

export function extractJobsFromText(text: string, existingCustomers: Customer[] = []) {
  const detection = detectSensitiveDocument({ text });
  const safeText = detection.mayBeSensitive ? textForSafeExtraction(text, "create_job") : text;
  return analyseImportContent({ text: safeText, requestedKind: "jobs", existingCustomers }).jobRows;
}

export function cleanImportedRow<T>(row: T) {
  return row;
}

export function prepareSafeTextForAI(text: string, choice: SafeExtractionChoice) {
  const detection = detectSensitiveDocument({ text });
  if (!detection.mayBeSensitive) return text;
  return maskSensitiveText(textForSafeExtraction(text, choice));
}

export function explainImportIssues(issues: string[]) {
  return issues.length ? issues.join(" ") : "Pocket OS found records that look ready to review.";
}

export function suggestImportKind(text: string): ImportKind {
  return classifyImportContent(text);
}
