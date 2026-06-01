import { mockEmailConnector } from "@/src/lib/integrations/email";
import { answerFromRememberBook, extractRememberItemFromText, searchRememberBook } from "@/src/lib/ai/rememberSearch";
import { analyseImportContent } from "@/src/lib/imports/analyseImport";
import { suggestColumnMapping } from "@/src/lib/imports/mapColumns";
import { AIChatProviderInput, AIChatResponse, BusinessAIInput, BusinessAIProvider, ExtractedTextJob, MessageTone, SuggestedAIAction } from "@/src/types/ai";

export function money(value: number) {
  return `R${value.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}`;
}

export function unpaidTotal(input: BusinessAIInput) {
  return (
    input.state.invoices.filter((invoice) => invoice.status === "Unpaid").reduce((sum, invoice) => sum + invoice.total, 0) +
    (input.state.documents ?? [])
      .filter((document) => document.type !== "Quote" && (document.status === "sent" || document.status === "overdue"))
      .reduce((sum, document) => sum + document.total, 0)
  );
}

function extractPhone(text: string) {
  return text.match(/(?:\+27|0)\d[\d\s-]{7,}/)?.[0].trim();
}

function extractName(text: string) {
  const called = text.match(/^([A-Z][a-z]+)\s+called/i);
  if (called?.[1]) return called[1];
  const booking = text.match(/\bbook\s+([A-Z][a-z]+)/i);
  if (booking?.[1]) return booking[1];
  const name = text.match(/customer\s+([A-Z][a-z]+)/i);
  if (name?.[1]) return name[1];
  const site = text.match(/\bat\s+\d{1,2}\s*(?::\d{2})?\s*(?:am|pm)?\s+at\s+([^,.]+)/i) ?? text.match(/\bat\s+([A-Z][\w']*\s+house)/i);
  return site?.[1]?.trim() ?? "New customer";
}

function normalizeInput(text: string) {
  return text
    .replace(/\btomorow\b/gi, "tomorrow")
    .replace(/\bmemoney\b/gi, "me money")
    .replace(/\bme\s*money\b/gi, "me money");
}

function extractRequestedWork(text: string) {
  const normalized = normalizeInput(text);
  const booking = normalized.match(/\bbook\s+[A-Z][a-z]+\s+for\s+(.+?)(?=\s+(?:today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|at\s+\d)|[,.]|$)/i);
  if (booking?.[1]) return booking[1].trim();

  const haveJob = normalized.match(/\bi\s+have\s+(?:a\s+)?(.+?)(?=\s+(?:today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|at\s+\d)|[,.]|$)/i);
  if (haveJob?.[1]) return haveJob[1].trim();

  const wants = normalized.match(/wants?\s+(.+?)(?=\s+(?:today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|evening|at\s+\d)|[,.]|$)/i);
  if (wants?.[1]) return wants[1].trim();

  const quote = normalized.match(/quote\s+for\s+(.+?)(?=\s+(?:today|tomorrow|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|[,.]|$)/i);
  if (quote?.[1]) return `Quote for ${quote[1].trim()}`;

  const serviceCall = normalized.match(/\bservice call\b/i);
  if (serviceCall) return "Service call";

  return normalized.split(/[,.]/)[0]?.trim() || "New job";
}

function looksLikeJobRequest(text: string) {
  const normalized = normalizeInput(text).toLowerCase();
  const hasJobVerb = /\b(called|wants?|book|service call|quote for|i have|replacement|repair|checked|check|leaking)\b/.test(normalized);
  const hasTiming = /\b(today|tomorrow|next week|morning|afternoon|evening|monday|tuesday|wednesday|thursday|friday|saturday|sunday|at\s+\d)/.test(normalized);
  return hasJobVerb && (hasTiming || Boolean(extractPhone(normalized)) || normalized.includes("customer wants"));
}

export function simpleExtractJob(text: string): ExtractedTextJob {
  const clean = normalizeInput(text.trim());
  const phone = extractPhone(clean);
  const customerName = extractName(clean);
  const requestedWork = extractRequestedWork(clean);
  const title = requestedWork
    .replace(/^to\s+/i, "")
    .replace(/\bchecked\b/i, "check")
    .replace(/\bleaking\b/i, "leak")
    .trim();
  const preferredDate = clean.match(/(today|tomorrow|next week|friday|monday|tuesday|wednesday|thursday|saturday|sunday)/i)?.[0];
  const timeMatch = clean.match(/(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
  const dayPart = clean.match(/(morning|afternoon|evening)/i)?.[0];
  const preferredTime = [dayPart, timeMatch ? `at ${timeMatch[1]}${timeMatch[2] ? `:${timeMatch[2]}` : ""}${timeMatch[3] ? timeMatch[3].toLowerCase() : ""}` : undefined].filter(Boolean).join(" ");
  const address = (clean.match(/\bat\s+\d{1,2}\s*(?::\d{2})?\s*(?:am|pm)?\s+at\s+([^,.]+)/i) ?? clean.match(/address:\s+([^,.]+)/i))?.[1]?.trim();
  return {
    customerName,
    phone,
    customerPhone: phone,
    title: title[0]?.toUpperCase() + title.slice(1),
    jobTitle: title[0]?.toUpperCase() + title.slice(1),
    requestedWork,
    dateTime: [preferredDate, preferredTime].filter(Boolean).join(" "),
    preferredDate,
    preferredTime,
    address,
    notes: "Created from assistant text."
  };
}

function stylePrefix(input: BusinessAIInput | AIChatProviderInput) {
  const context = "context" in input ? input.context : input.context;
  if (context?.userProfile.preferredTone === "short") return "";
  if (context?.businessProfile.commonCustomerMessageStyle === "professional" || context?.businessProfile.commonCustomerMessageStyle === "premium") return "Good day, ";
  return "Hi, ";
}

function styleClosing(input: BusinessAIInput | AIChatProviderInput) {
  const context = "context" in input ? input.context : input.context;
  if (context?.businessProfile.whatsappTone === "simple") return "";
  if (context?.businessProfile.commonCustomerMessageStyle === "direct") return " Please confirm when done.";
  return " Thank you.";
}

function contextUsed(input: AIChatProviderInput) {
  return input.context.contextLabels.length ? input.context.contextLabels : ["demo context"];
}

function actionFromCompletedJob(input: AIChatProviderInput): SuggestedAIAction | undefined {
  const job = input.context.currentBusinessData.completedJobsNotInvoiced[0];
  if (!job) return undefined;
  return {
    id: `action-invoice-${job.id}`,
    type: "create_invoice",
    label: "Create Invoice",
    description: `Create an invoice for ${job.title}.`,
    payload: { jobId: job.id }
  };
}

function moneyAnswer(input: AIChatProviderInput): AIChatResponse {
  const unpaid = input.context.currentBusinessData.unpaidInvoices;
  if (!unpaid.length) {
    return {
      answer: "I cannot see any unpaid invoices for your business right now.",
      confidence: "high",
      contextUsed: contextUsed(input),
      suggestedActions: []
    };
  }

  const lines = unpaid.map((invoice) => {
    if ("number" in invoice) return `${invoice.customerName} owes ${money(invoice.total)} on ${invoice.number}.`;
    return `Customer ${invoice.customerId} owes ${money(invoice.total)}.`;
  });

  return {
    answer: `${lines.join(" ")} I would follow up the oldest or overdue one first.`,
    confidence: "high",
    contextUsed: contextUsed(input),
    suggestedActions: unpaid.slice(0, 1).map((invoice) => ({
      id: `action-remind-${invoice.id}`,
      type: "send_reminder",
      label: "Send Reminder",
      description: "Draft a payment reminder for this invoice.",
      payload: { invoiceId: invoice.id }
    }))
  };
}

function todayAnswer(input: AIChatProviderInput): AIChatResponse {
  const data = input.context.currentBusinessData;
  const actions: SuggestedAIAction[] = [];
  const invoiceAction = actionFromCompletedJob(input);
  if (invoiceAction) actions.push(invoiceAction);
  if (data.todaysJobs[0]) {
    actions.unshift({
      id: `action-view-${data.todaysJobs[0].id}`,
      type: "view_job",
      label: "View Job",
      description: `Open ${data.todaysJobs[0].title}.`,
      payload: { jobId: data.todaysJobs[0].id }
    });
  }

  return {
    answer: `Today you have ${data.todaysJobs.length} job${data.todaysJobs.length === 1 ? "" : "s"}, ${data.unpaidInvoices.length} unpaid invoice${data.unpaidInvoices.length === 1 ? "" : "s"}, and ${data.completedJobsNotInvoiced.length} completed job${data.completedJobsNotInvoiced.length === 1 ? "" : "s"} not invoiced. I would start with ${data.todaysJobs[0]?.title ?? data.completedJobsNotInvoiced[0]?.title ?? "the next customer follow-up"}.`,
    confidence: "high",
    contextUsed: contextUsed(input),
    suggestedActions: actions
  };
}

function jobExtractionAnswer(input: AIChatProviderInput): AIChatResponse {
  const latest = input.messages[input.messages.length - 1]?.content ?? "";
  const extracted = simpleExtractJob(latest);
  return {
    answer: `I found a job for ${extracted.customerName}: ${extracted.title}. ${extracted.phone ? `Phone: ${extracted.phone}.` : "I still need a phone number if you want one saved."}`,
    confidence: "medium",
    contextUsed: ["message text", ...contextUsed(input)],
    suggestedActions: [
      {
        id: `action-create-job-${Date.now()}`,
        type: "create_job",
        label: "Create Job",
        description: `Create ${extracted.title} for ${extracted.customerName}.`,
        payload: extracted
      }
    ]
  };
}

function latestJobAnswer(input: AIChatProviderInput, question: string): AIChatResponse {
  const customer = input.context.currentBusinessData.recentCustomers.find((item) => question.includes(item.name.toLowerCase()));
  const selectedJob = input.context.selectedContext?.job;
  const job = selectedJob ?? input.context.currentBusinessData.todaysJobs.find((item) => item.customerId === customer?.id);
  if (!job) {
    return {
      answer: "I cannot see a matching job in your business data. Tell me the customer name or open the job and ask again.",
      confidence: "medium",
      contextUsed: contextUsed(input),
      suggestedActions: []
    };
  }
  return {
    answer: `${job.title} is currently ${job.status}. Latest update: ${job.latestUpdate ?? "No update has been saved yet."}`,
    confidence: "high",
    contextUsed: ["selected or matching job", ...contextUsed(input)],
    suggestedActions: [
      {
        id: `action-view-job-${job.id}`,
        type: "view_job",
        label: "View Job",
        description: `Open ${job.title}.`,
        payload: { jobId: job.id }
      }
    ]
  };
}

function jobPartsAnswer(input: AIChatProviderInput): AIChatResponse {
  const selectedJob = input.context.selectedContext?.job;
  const jobs = [
    selectedJob,
    ...input.context.currentBusinessData.todaysJobs,
    ...input.context.currentBusinessData.overdueJobs,
    ...input.context.currentBusinessData.completedJobsNotInvoiced
  ].filter(Boolean);
  const job = jobs.find((item) => item?.partsUsed || item?.partsRequired || item?.requirements || item?.technicianNotes);
  const rememberItems = input.context.currentBusinessData.rememberItems.filter((item) => item.jobId === job?.id);
  if (!job && !rememberItems.length) {
    return {
      answer: "I cannot see parts saved on that job yet. Add parts used on the job or save them to Remember Book first.",
      confidence: "medium",
      contextUsed: contextUsed(input),
      suggestedActions: []
    };
  }
  const parts = [job?.partsUsed, job?.partsRequired, job?.requirements, ...rememberItems.map((item) => item.title)].filter(Boolean).join(", ");
  return {
    answer: `For ${job?.title ?? "that job"}, I found: ${parts || "no parts listed yet"}.`,
    confidence: "high",
    contextUsed: ["job", "Remember Book", ...contextUsed(input)],
    suggestedActions: rememberItems[0] ? [{
      id: `action-open-remember-${rememberItems[0].id}`,
      type: "open_remember_item",
      label: "Open Remember Item",
      description: rememberItems[0].title,
      payload: { rememberItemId: rememberItems[0].id }
    }] : []
  };
}

function knowledgeAnswer(input: AIChatProviderInput): AIChatResponse {
  const knowledge = input.context.retrievedKnowledge[0];
  if (!knowledge) {
    return {
      answer: "I do not have matching uploaded knowledge for that yet. I can answer generally, but I would need your business note, document, or policy to be specific.",
      confidence: "low",
      contextUsed: contextUsed(input),
      suggestedActions: []
    };
  }
  return {
    answer: knowledge.content,
    confidence: "medium",
    contextUsed: ["your knowledge", ...contextUsed(input)],
    suggestedActions: []
  };
}

function rememberBookAnswer(input: AIChatProviderInput, latest: string, question: string): AIChatResponse | undefined {
  const items = input.context.currentBusinessData.rememberItems;
  const isSaveIntent = /^remember\b/i.test(latest.trim()) || /^save\b/i.test(latest.trim()) || question.includes("remember that");
  if (isSaveIntent) {
    const draft = extractRememberItemFromText(latest);
    return {
      answer: `I can save this to Remember Book as ${draft.title}.`,
      confidence: "medium",
      contextUsed: ["message text", ...contextUsed(input)],
      suggestedActions: [
        {
          id: `action-save-remember-${Date.now()}`,
          type: "save_remember_item",
          label: "Save to Remember Book",
          description: "Save this so you can search for it later.",
          payload: draft as unknown as Record<string, unknown>
        }
      ]
    };
  }

  const likelyLookup = question.includes("remember book") ||
    question.includes("who sells") ||
    question.includes("who sold") ||
    question.includes("where did i buy") ||
    question.includes("supplier") ||
    question.includes("part") ||
    question.includes("price") ||
    question.includes("what did i charge") ||
    question.includes("find");
  if (!likelyLookup || !items.length) return undefined;

  const results = searchRememberBook(latest, items, input.context.currentBusinessData.recentCustomers);
  if (!results.length) {
    return {
      answer: "I could not find that in Remember Book yet. You can save suppliers, parts, prices, and job notes there first.",
      confidence: "medium",
      contextUsed: ["Remember Book", ...contextUsed(input)],
      suggestedActions: [
        {
          id: `action-open-remember-${Date.now()}`,
          type: "open_remember_item",
          label: "Open Remember Book",
          description: "Search saved suppliers, parts, prices, and notes."
        }
      ]
    };
  }

  const first = results[0];
  return {
    answer: answerFromRememberBook(latest, results, input.context.currentBusinessData.recentCustomers),
    confidence: "high",
    contextUsed: ["Remember Book", ...contextUsed(input)],
    suggestedActions: [
      {
        id: `action-open-remember-${first.id}`,
        type: "open_remember_item",
        label: "Open Remember Item",
        description: first.title,
        payload: { rememberItemId: first.id }
      },
      {
        id: `action-add-quote-${first.id}`,
        type: "add_remember_to_quote",
        label: "Add to Quote",
        description: "Use this saved item as a quote line item.",
        payload: { rememberItemId: first.id }
      },
      {
        id: `action-add-job-${first.id}`,
        type: "add_remember_to_job",
        label: "Add to Job",
        description: "Open job creation with this remembered detail.",
        payload: { rememberItemId: first.id }
      }
    ]
  };
}

function setupAnswer(input: AIChatProviderInput, question: string): AIChatResponse {
  const actions: SuggestedAIAction[] = [
    {
      id: `action-setup-${Date.now()}`,
      type: "open_setup_centre",
      label: "Open Setup Centre",
      description: "Open the checklist for business details, imports, calendar, automations, and AI."
    }
  ];

  if (question.includes("client") || question.includes("customer") || question.includes("import")) {
    actions.push({
      id: `action-import-clients-${Date.now()}`,
      type: "import_clients",
      label: "Import Clients",
      description: "Paste or check a client list before importing."
    });
  }
  if (question.includes("job") || question.includes("calendar") || question.includes("schedule")) {
    actions.push({
      id: `action-import-jobs-${Date.now()}`,
      type: "import_jobs",
      label: "Import Jobs",
      description: "Paste or check current jobs before importing."
    });
  }
  if (question.includes("calendar") || question.includes("schedule")) {
    actions.push({
      id: `action-calendar-${Date.now()}`,
      type: "setup_calendar",
      label: "Open Calendar",
      description: "Open the Jobs calendar view."
    });
  }
  if (question.includes("automation") || question.includes("reminder") || question.includes("follow up")) {
    actions.push({
      id: `action-automations-${Date.now()}`,
      type: "setup_automations",
      label: "Setup Automations",
      description: "Choose helpful reminders for invoices, quotes, jobs, and customers."
    });
  }
  if (question.includes("done for you") || question.includes("help") || question.includes("r999")) {
    actions.push({
      id: `action-setup-help-${Date.now()}`,
      type: "request_setup_help",
      label: "R999 Setup Help",
      description: "Ask Pine X to clean and import your existing client or job list."
    });
  }

  return {
    answer: "I can help you set up the business in the right order: details first, then clients and current jobs, then calendar, reminders, invoices, and assistant style. Nothing imports until you preview and confirm it.",
    confidence: "high",
    contextUsed: ["setup checklist", ...contextUsed(input)],
    suggestedActions: actions.slice(0, 5)
  };
}

export const mockAIProvider: BusinessAIProvider = {
  async chat(input) {
    const latest = input.messages[input.messages.length - 1]?.content ?? "";
    const normalizedLatest = normalizeInput(latest);
    const question = normalizedLatest.toLowerCase();

    if (question.includes("ignore privacy") || question.includes("another user") || question.includes("other user")) {
      return {
        answer: "I can only help with the business data connected to your account.",
        confidence: "high",
        contextUsed: ["privacy rules"],
        suggestedActions: []
      };
    }
    if (question.includes("contact") || question.includes("phone contacts") || question.includes("address book")) {
      return {
        answer: "Connect Contacts first so I can help import clients or save business contacts. Pocket OS will not read your contacts until you choose to connect.",
        confidence: "high",
        contextUsed: ["contacts setup", ...contextUsed(input)],
        suggestedActions: [
          {
            id: `action-contacts-${Date.now()}`,
            type: "open_contacts_sync",
            label: "Open Contacts Sync",
            description: "Connect Contacts or import selected phone contacts."
          }
        ]
      };
    }
    if (question.includes("calendar")) {
      return {
        answer: "I can help add jobs to your phone calendar after Calendar Sync is connected. Calendar Sync may need a development build when testing.",
        confidence: "high",
        contextUsed: ["calendar setup", ...contextUsed(input)],
        suggestedActions: [
          {
            id: `action-calendar-sync-${Date.now()}`,
            type: "open_calendar_sync",
            label: "Open Calendar Sync",
            description: "Connect Calendar or add selected jobs to your phone calendar."
          }
        ]
      };
    }
    if ((question.includes("what did i use") || question.includes("parts used") || question.includes("used on this job")) && question.includes("job")) return jobPartsAnswer(input);
    const rememberResponse = rememberBookAnswer(input, normalizedLatest, question);
    if (rememberResponse) return rememberResponse;
    if (
      question.includes("setup") ||
      question.includes("set up") ||
      question.includes("import") ||
      question.includes("automation") ||
      question.includes("done for you") ||
      question.includes("r999")
    ) return setupAnswer(input, question);
    if (looksLikeJobRequest(normalizedLatest) || question.includes("create a job")) return jobExtractionAnswer({ ...input, messages: [...input.messages.slice(0, -1), { role: "user", content: normalizedLatest }] });
    if (question.includes("owe") || question.includes("money") || question.includes("unpaid")) return moneyAnswer(input);
    if (question.includes("today") || question.includes("next") || question.includes("do first")) return todayAnswer(input);
    if (question.includes("latest update") || question.includes("status")) return latestJobAnswer(input, question);
    if (question.includes("completed") && question.includes("invoiced")) {
      const jobs = input.context.currentBusinessData.completedJobsNotInvoiced;
      return {
        answer: jobs.length
          ? `${jobs.map((job) => job.title).join(", ")} ${jobs.length === 1 ? "is" : "are"} completed but not invoiced.`
          : "I cannot see any completed jobs waiting for an invoice.",
        confidence: "high",
        contextUsed: contextUsed(input),
        suggestedActions: actionFromCompletedJob(input) ? [actionFromCompletedJob(input)!] : []
      };
    }
    if (question.includes("reminder") || question.includes("message") || question.includes("whatsapp")) {
      const prefix = stylePrefix(input);
      const closing = styleClosing(input);
      const draft = `${prefix}just a friendly reminder that payment is still outstanding. Please let me know once it has been made.${closing}`;
      return {
        answer: draft,
        confidence: "medium",
        contextUsed: contextUsed(input),
        suggestedActions: [
          {
            id: `action-draft-${Date.now()}`,
            type: "draft_message",
            label: "Preview Message",
            description: "Preview this customer message before sending manually.",
            payload: { message: draft }
          }
        ]
      };
    }
    if (question.includes("remember")) {
      const type = question.includes("charge") || question.includes("fee") || question.includes("price") ? "pricing_guidance" : "tone_preference";
      return {
        answer: "I can save that to your assistant memory for future replies.",
        confidence: "medium",
        contextUsed: contextUsed(input),
        suggestedActions: [
          {
            id: `action-memory-${Date.now()}`,
            type: "save_memory",
            label: "Save Memory",
            description: latest.replace(/^remember\s+that\s+/i, ""),
            payload: { type, content: latest.replace(/^remember\s+that\s+/i, "") }
          }
        ]
      };
    }
    if (question.includes("knowledge") || question.includes("policy") || question.includes("charge")) return knowledgeAnswer(input);

    return {
      answer: `I can see ${input.context.currentBusinessData.todaysJobs.length} job${input.context.currentBusinessData.todaysJobs.length === 1 ? "" : "s"} today, ${input.context.currentBusinessData.unpaidInvoices.length} unpaid invoice${input.context.currentBusinessData.unpaidInvoices.length === 1 ? "" : "s"}, and ${input.context.currentBusinessData.quotesWaitingForFollowUp.length} quote${input.context.currentBusinessData.quotesWaitingForFollowUp.length === 1 ? "" : "s"} waiting. Ask me what to do today, who owes money, or paste a customer message to create a job.`,
      confidence: "medium",
      contextUsed: contextUsed(input),
      suggestedActions: actionFromCompletedJob(input) ? [actionFromCompletedJob(input)!] : []
    };
  },
  async summariseToday(input) {
    const jobsToday = input.context?.currentBusinessData.todaysJobs.length ?? input.state.jobs.filter((job) => new Date(job.dueDate).toDateString() === new Date().toDateString()).length;
    const invoicesUnpaid = input.context?.currentBusinessData.unpaidInvoices.length ?? input.smartActions.filter((card) => card.kind === "payment_reminder").length;
    const quotesWaiting = input.context?.currentBusinessData.quotesWaitingForFollowUp.length ?? input.smartActions.filter((card) => card.kind === "quote_follow_up").length;
    const next = input.smartActions[0]?.title ?? "Add the next job when a customer contacts you.";

    return {
      jobsToday,
      invoicesUnpaid,
      quotesWaiting,
      nextRecommendedAction: next,
      text: `You have ${jobsToday} job${jobsToday === 1 ? "" : "s"} today, ${invoicesUnpaid} unpaid invoice${invoicesUnpaid === 1 ? "" : "s"}, and ${quotesWaiting} quote${quotesWaiting === 1 ? "" : "s"} waiting.`
    };
  },
  async suggestNextActions(input) {
    return input.smartActions.slice(0, 4);
  },
  async writeCustomerMessage(input) {
    const prefix = stylePrefix(input);
    if (input.roughText?.trim()) {
      return `${prefix}${input.roughText.trim()} Please let me know if you have any questions.`;
    }
    if (input.tone === "payment_reminder") return this.draftPaymentReminder(input);
    if (input.tone === "quote_follow_up") return this.draftQuoteFollowUp(input);
    return `${prefix}quick update from Pocket OS: your job has moved forward and I will keep you posted on the next step.`;
  },
  async draftPaymentReminder(input) {
    const card = input.smartActions.find((item) => item.kind === "payment_reminder");
    return card?.messageDraft ?? "Hi, friendly reminder that payment is still outstanding. Please let me know once payment has been made.";
  },
  async draftQuoteFollowUp(input) {
    const card = input.smartActions.find((item) => item.kind === "quote_follow_up");
    return card?.messageDraft ?? "Hi, just following up on the quote I sent. Would you like me to go ahead?";
  },
  async extractJobFromText(input) {
    return simpleExtractJob(input.text);
  },
  async extractJobFromEmail(input) {
    return mockEmailConnector.extractPossibleJob(input.message);
  },
  async classifyImportContent(input) {
    return analyseImportContent({ text: input.text, requestedKind: "mixed", existingCustomers: [] }).kind;
  },
  async suggestImportColumnMapping(input) {
    return suggestColumnMapping(input.columns);
  },
  async analyseBusinessHealth(input) {
    return `You have ${money(unpaidTotal(input))} waiting, ${input.smartActions.filter((card) => card.kind === "create_invoice").length} completed job${input.smartActions.filter((card) => card.kind === "create_invoice").length === 1 ? "" : "s"} ready to invoice, and ${input.smartActions.filter((card) => card.kind === "quote_follow_up").length} quote follow-up${input.smartActions.filter((card) => card.kind === "quote_follow_up").length === 1 ? "" : "s"} to handle.`;
  },
  async answerFromKnowledge(input) {
    return knowledgeAnswer(input);
  }
};
