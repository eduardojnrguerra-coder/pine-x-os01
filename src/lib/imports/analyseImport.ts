import { detectImportType } from "@/src/lib/imports/detectImportType";
import { analyseFileType, parseCsv } from "@/src/lib/imports/fileReaders";
import { suggestColumnMapping } from "@/src/lib/imports/mapColumns";
import { validateClientRows, validateJobRows } from "@/src/lib/imports/validateRows";
import { Customer, JobStatus } from "@/src/types";
import { ImportAnalysis, ImportClientRow, ImportJobRow, ImportKind } from "@/src/types/imports";

function dateFromWords(text: string) {
  const lower = text.toLowerCase().replace("tomorow", "tomorrow");
  const date = new Date();
  if (lower.includes("tomorrow")) date.setDate(date.getDate() + 1);
  return date.toISOString();
}

function phoneFromText(text: string) {
  return text.match(/(?:\+27|0)\d[\d\s-]{7,}/)?.[0]?.trim() ?? "";
}

function amountFromText(text: string) {
  const match = text.match(/R\s?(\d+(?:[.,]\d+)?)/i) ?? text.match(/\b(\d{3,})\b/);
  return match ? Number(match[1].replace(",", ".")) || undefined : undefined;
}

function titleFromText(text: string) {
  const clean = text.replace(phoneFromText(text), "").replace(/\b(today|tomorrow|tomorow|friday|monday|tuesday|wednesday|thursday|saturday|sunday|at\s+\d{1,2}(:\d{2})?\s?(am|pm)?)\b/gi, "").trim();
  const afterName = clean.split(",").slice(1).join(",").trim();
  return afterName || clean.split(/\s+/).slice(1, 5).join(" ") || "Imported job";
}

function textRows(text: string, kind: ImportKind, existingCustomers: Customer[]) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const clientRows: ImportClientRow[] = [];
  const jobRows: ImportJobRow[] = [];

  lines.forEach((line) => {
    const phone = phoneFromText(line);
    const name = line.replace(phone, "").split(/[,\-]/)[0]?.trim() || (phone ? "Unknown customer" : "");
    const hasJobSignal = /\b(job|repair|service|quote|replacement|check|checked|wants|called|tomorrow|today|friday|monday|tuesday|wednesday|thursday|saturday|sunday)\b/i.test(line);
    if (kind === "jobs" || kind === "mixed" || hasJobSignal) {
      jobRows.push({
        jobTitle: titleFromText(line),
        customerName: name || "Unknown customer",
        customerPhone: phone,
        description: line,
        scheduledAt: dateFromWords(line),
        dueAt: dateFromWords(line),
        amount: amountFromText(line),
        notes: "Imported from pasted list."
      });
    } else {
      clientRows.push({
        customerName: name || "Unknown customer",
        phone,
        notes: "Imported from pasted list."
      });
    }
  });

  return {
    clientRows: validateClientRows(clientRows, existingCustomers),
    jobRows: validateJobRows(jobRows, existingCustomers)
  };
}

function rowsFromCsv(text: string, existingCustomers: Customer[]) {
  const rows = parseCsv(text);
  const columns = rows[0] ?? [];
  const map = suggestColumnMapping(columns);
  const dataRows = rows.slice(1);
  const clientRows: ImportClientRow[] = [];
  const jobRows: ImportJobRow[] = [];

  dataRows.forEach((row) => {
    const record: Record<string, string> = {};
    columns.forEach((column, index) => {
      const mapped = map[column] ?? column;
      record[mapped] = row[index] ?? "";
    });
    if (record.jobTitle || record.scheduledAt || record.status || record.amount) {
      jobRows.push({
        jobTitle: record.jobTitle || record.description || "Imported job",
        customerName: record.customerName || "Unknown customer",
        customerPhone: record.phone,
        description: record.description || record.notes,
        status: record.status as JobStatus | undefined,
        scheduledAt: record.scheduledAt ? new Date(record.scheduledAt).toISOString() : undefined,
        amount: record.amount ? Number(record.amount) || undefined : undefined,
        notes: record.notes
      });
    } else {
      clientRows.push({
        customerName: record.customerName || "Unknown customer",
        phone: record.phone ?? "",
        email: record.email,
        address: record.address,
        notes: record.notes
      });
    }
  });

  return {
    columns,
    columnMap: map,
    clientRows: validateClientRows(clientRows, existingCustomers),
    jobRows: validateJobRows(jobRows, existingCustomers)
  };
}

export function analyseImportContent(input: {
  text: string;
  fileName?: string;
  requestedKind: ImportKind;
  existingCustomers: Customer[];
}): ImportAnalysis {
  const sourceType = analyseFileType(input.fileName || input.text);
  if (sourceType === "csv") {
    const csv = rowsFromCsv(input.text, input.existingCustomers);
    const kind = input.requestedKind === "mixed" ? detectImportType(csv.columns, input.text) : input.requestedKind;
    return {
      sourceType,
      kind,
      columns: csv.columns,
      columnMap: csv.columnMap,
      clientRows: kind === "jobs" || kind === "remember" ? [] : csv.clientRows,
      jobRows: kind === "clients" || kind === "remember" ? [] : csv.jobRows,
      issues: csv.columns.length ? [] : ["No columns found."]
    };
  }

  const kind = input.requestedKind === "mixed" ? detectImportType([], input.text) : input.requestedKind;
  if (kind === "remember") {
    return {
      sourceType,
      kind,
      columns: [],
      columnMap: {},
      clientRows: [],
      jobRows: [],
      issues: []
    };
  }
  const rows = textRows(input.text, kind, input.existingCustomers);
  return {
    sourceType,
    kind,
    columns: [],
    columnMap: {},
    clientRows: kind === "jobs" ? [] : rows.clientRows,
    jobRows: kind === "clients" ? [] : rows.jobRows,
    issues: []
  };
}
