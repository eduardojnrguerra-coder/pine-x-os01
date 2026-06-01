export function parseCsv(text: string) {
  const rows: string[][] = [];
  let cell = "";
  let row: string[] = [];
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === "\"" && quoted && next === "\"") {
      cell += "\"";
      index += 1;
    } else if (char === "\"") {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell.trim());
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (cell || row.length) {
        row.push(cell.trim());
        rows.push(row);
      }
      cell = "";
      row = [];
      if (char === "\r" && next === "\n") index += 1;
    } else {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }

  return rows.filter((current) => current.some(Boolean));
}

export function analyseFileType(nameOrText: string) {
  const lower = nameOrText.toLowerCase();
  if (/\.(png|jpg|jpeg|heic|webp)$/.test(lower)) return "image_placeholder" as const;
  if (lower.endsWith(".pdf")) return "pdf_placeholder" as const;
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "excel_placeholder" as const;
  if (lower.endsWith(".csv") || lower.includes(",")) return "csv" as const;
  return "paste" as const;
}
