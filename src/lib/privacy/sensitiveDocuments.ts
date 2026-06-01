import { ImportContentType, SafeExtractionChoice, SensitiveDetectionResult, UploadFileType } from "@/src/types/imports";

const idNumberPattern = /\b\d{13}\b/g;
const passportPattern = /\b[A-Z]{1,2}\d{6,9}\b/gi;
const bankNumberPattern = /\b(?:account|acc|iban|bank|branch)\D{0,12}\d[\d\s-]{6,18}\b/gi;
const idNumberDetectPattern = /\b\d{13}\b/;
const passportDetectPattern = /\b[A-Z]{1,2}\d{6,9}\b/i;
const bankNumberDetectPattern = /\b(?:account|acc|iban|bank|branch)\D{0,12}\d[\d\s-]{6,18}\b/i;

function compactLines(text: string) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function detectUploadFileType(input: { fileName?: string; text?: string }): UploadFileType {
  const name = (input.fileName ?? "").toLowerCase();
  const text = (input.text ?? "").trim();
  if (/\.(png|jpg|jpeg|heic|webp)$/.test(name)) return "image";
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".csv")) return "csv";
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) return "excel";
  if (name.endsWith(".txt")) return "text";
  if (!name && text.includes(",")) return "csv";
  if (text) return "text";
  return "unknown";
}

function detectContentType(text: string): { contentType: ImportContentType; reasons: string[] } {
  const lower = text.toLowerCase();
  const reasons: string[] = [];

  if (/\b(id document|identity document|identity number|id number|driver'?s licen[cs]e|drivers licen[cs]e|driving licen[cs]e|passport)\b/i.test(text)) {
    reasons.push("identity document keywords");
    return { contentType: "id_licence_passport", reasons };
  }
  if (/\b(bank statement|bank account|account number|iban|branch code)\b/i.test(text) || bankNumberDetectPattern.test(text)) {
    reasons.push("banking details");
    return { contentType: "bank_statement", reasons };
  }
  if (/\b(payslip|salary|pay slip|employee number|gross pay|net pay)\b/i.test(text)) {
    reasons.push("payroll keywords");
    return { contentType: "payslip", reasons };
  }
  if (/\b(medical|doctor|diagnosis|patient|clinic|hospital|prescription)\b/i.test(text)) {
    reasons.push("medical keywords");
    return { contentType: "medical_document", reasons };
  }
  if (/\b(tax|sars|vat return|income tax|tax number)\b/i.test(text)) {
    reasons.push("tax keywords");
    return { contentType: "tax_document", reasons };
  }
  if (/\b(contract|affidavit|court|attorney|lawyer|legal|case number)\b/i.test(text)) {
    reasons.push("legal keywords");
    return { contentType: "legal_document", reasons };
  }
  if (idNumberDetectPattern.test(text) || passportDetectPattern.test(text)) {
    reasons.push("possible ID or passport number");
    return { contentType: "unknown_sensitive_document", reasons };
  }
  if (/\b(invoice|tax invoice|inv-|amount due|subtotal)\b/i.test(text)) return { contentType: "invoice_list", reasons };
  if (/\b(quote|quotation|estimate)\b/i.test(text)) return { contentType: "quote_list", reasons };
  if (/\b(job|repair|service|scheduled|booking|appointment)\b/i.test(text)) return { contentType: "job_list", reasons };
  if (/\b(customer|client|phone|email|whatsapp|address)\b/i.test(text)) return { contentType: "client_list", reasons };
  return { contentType: "unknown", reasons };
}

export function maskSensitiveText(text: string) {
  return text
    .replace(bankNumberPattern, "[bank details hidden]")
    .replace(idNumberPattern, "[ID number hidden]")
    .replace(passportPattern, "[passport/licence number hidden]");
}

export function removeSensitiveFieldsFromText(text: string) {
  return compactLines(maskSensitiveText(text))
    .filter((line) => !/\b(id number|identity number|passport|licen[cs]e|bank account|account number|iban|branch code|salary|diagnosis|tax number)\b/i.test(line))
    .join("\n");
}

export function textForSafeExtraction(text: string, choice: SafeExtractionChoice) {
  const withoutSensitiveFields = removeSensitiveFieldsFromText(text);
  if (choice === "extract_contact_details_only" || choice === "create_customer") {
    return compactLines(withoutSensitiveFields)
      .filter((line) => /(?:\+27|0)\d[\d\s-]{7,}|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(line))
      .join("\n") || withoutSensitiveFields.split(/\r?\n/).slice(0, 5).join("\n");
  }
  if (choice === "create_job") {
    return compactLines(withoutSensitiveFields)
      .filter((line) => /\b(job|repair|service|booking|appointment|quote|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(line))
      .join("\n") || withoutSensitiveFields.split(/\r?\n/).slice(0, 5).join("\n");
  }
  if (choice === "save_private_note") {
    return maskSensitiveText(withoutSensitiveFields).slice(0, 1000);
  }
  return "";
}

export function detectSensitiveDocument(input: { text: string; fileName?: string }): SensitiveDetectionResult {
  const fileType = detectUploadFileType(input);
  const combinedText = [input.fileName, input.text].filter(Boolean).join("\n");
  const { contentType, reasons } = detectContentType(combinedText);
  const hasSensitiveNumber = idNumberDetectPattern.test(combinedText) || passportDetectPattern.test(combinedText) || bankNumberDetectPattern.test(combinedText);
  const sensitiveContent = [
    "id_licence_passport",
    "bank_statement",
    "payslip",
    "medical_document",
    "tax_document",
    "legal_document",
    "unknown_sensitive_document"
  ].includes(contentType);
  const mayBeSensitive = sensitiveContent || hasSensitiveNumber;
  const safeText = removeSensitiveFieldsFromText(input.text);
  return {
    fileType,
    contentType,
    mayBeSensitive,
    reasons: mayBeSensitive && !reasons.length ? ["possible private number"] : reasons,
    maskedPreview: maskSensitiveText(combinedText).slice(0, 500),
    safeText,
    riskLevel: mayBeSensitive ? (contentType === "id_licence_passport" || contentType === "bank_statement" ? "high" : "medium") : "low"
  };
}

export function privacySafeImportLog(event: string, detection: SensitiveDetectionResult, extra?: Record<string, string | number | boolean>) {
  console.info("privacy_import_event", {
    event,
    fileType: detection.fileType,
    contentType: detection.contentType,
    mayBeSensitive: detection.mayBeSensitive,
    riskLevel: detection.riskLevel,
    reasonCount: detection.reasons.length,
    ...extra
  });
}
