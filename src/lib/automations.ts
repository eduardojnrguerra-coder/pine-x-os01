import { AppState, MoneyDocument } from "@/src/types";
import { AutomationTemplate, AutomationTemplateId, SmartActionCard } from "@/src/types/automations";
import { isToday } from "@/src/utils/format";

function isEnabled(templates: AutomationTemplate[], id: AutomationTemplateId) {
  return templates.find((template) => template.id === id)?.enabled ?? true;
}

function daysBetween(date: string) {
  const value = new Date(date).getTime();
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.floor((Date.now() - value) / 86400000));
}

function isInvoice(document: MoneyDocument) {
  return document.type !== "Quote";
}

function isWaitingQuote(document: MoneyDocument) {
  return document.type === "Quote" && document.status === "sent";
}

function isUnpaidDocument(document: MoneyDocument) {
  return isInvoice(document) && (document.status === "sent" || document.status === "unpaid" || document.status === "part_paid" || document.status === "overdue");
}

function firstName(name: string) {
  return name.split(" ")[0] || name;
}

export function getSmartActionCards(state: AppState, templates: AutomationTemplate[]) {
  const cards: SmartActionCard[] = [];
  const documents = state.documents ?? [];
  const jobsToday = state.jobs.filter((job) => isToday(job.dueDate));
  const completedJobsNotInvoiced = state.jobs.filter(
    (job) => job.status === "Completed" && !job.invoiceId && job.paymentStatus !== "Paid"
  );
  const completedJobsNotInvoicedTotal = completedJobsNotInvoiced.reduce((sum, job) => sum + (job.amount ?? job.price ?? 0), 0);
  const unpaidDocumentTotal = documents.filter(isUnpaidDocument).reduce((sum, document) => sum + document.total, 0);
  const unpaidInvoiceTotal = state.invoices
    .filter((invoice) => invoice.status === "Unpaid")
    .reduce((sum, invoice) => sum + invoice.total, 0);
  const waitingQuoteDocuments = documents.filter(isWaitingQuote);
  const waitingQuoteDocumentTotal = waitingQuoteDocuments.reduce((sum, document) => sum + document.total, 0);
  const waitingQuoteTotal = waitingQuoteDocumentTotal + state.quotes.filter((quote) => quote.status === "Sent").reduce((sum, quote) => sum + quote.total, 0);
  const quotesWaiting = waitingQuoteDocuments.length + state.quotes.filter((quote) => quote.status === "Sent").length;
  const unpaidTotal = unpaidDocumentTotal + unpaidInvoiceTotal;
  const inactiveDays = templates.find((template) => template.id === "customer_follow_up")?.settings.days ?? 60;
  const inactiveCustomers = state.customers.filter((customer) => {
    if (customer.reactivated) return false;
    const customerJobs = state.jobs
      .filter((job) => job.customerId === customer.id || job.customerName?.toLowerCase() === customer.name.toLowerCase())
      .sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime());
    const latestJob = customerJobs[0];
    if (latestJob) return daysBetween(latestJob.dueDate) >= inactiveDays;
    return state.jobs.length > 0;
  });
  const jobsWithNoUpdate = state.jobs.filter((job) => job.status !== "Completed" && job.status !== "Paid" && !job.latestUpdate).length;
  const scheduledJobsWithNoReminder = state.jobs.filter((job) => job.status === "Scheduled" && !job.reminderDate).length;
  const isMechanic = state.profile.businessType === "Mechanic";

  if (!state.jobs.length) {
    cards.push({
      id: "first-job",
      kind: "new_job",
      title: "Add your first job",
      text: "Start by saving today's first job. Takes about 20 seconds.",
      buttonLabel: "New Job",
      icon: "add-circle-outline",
      priority: 100
    });
  }

  if (isEnabled(templates, "daily_business_summary") && state.jobs.length) {
    const moneyWaiting = unpaidTotal + waitingQuoteTotal + completedJobsNotInvoicedTotal;
    cards.push({
      id: "daily-summary",
      kind: "daily_summary",
      title: "Today needs a quick look",
      text: `You have ${jobsToday.length} job${jobsToday.length === 1 ? "" : "s"} today and R${moneyWaiting.toLocaleString("en-ZA", { maximumFractionDigits: 0 })} waiting.`,
      buttonLabel: "Open Assistant",
      icon: "sparkles-outline",
      priority: 80
    });
  }

  if (isEnabled(templates, "invoice_completed_jobs")) {
    completedJobsNotInvoiced.slice(0, 3).forEach((job, index) => {
      cards.push({
        id: `invoice-job-${job.id}`,
        kind: "create_invoice",
        title: "Send invoice for completed job",
        text: `${job.customerName || "This customer"}'s job is done but no invoice was sent.`,
        buttonLabel: "Create Invoice",
        icon: "document-text-outline",
        priority: 95 - index,
        targetId: job.id,
        targetType: "job"
      });
    });
  }

  if (isMechanic) {
    state.jobs.filter((job) => job.status === "Waiting for Approval").slice(0, 2).forEach((job, index) => {
      cards.push({
        id: `approval-follow-up-${job.id}`,
        kind: "customer_update",
        title: "Approval follow-up needed",
        text: `${job.customerName || "This customer"} has a vehicle waiting for approval.`,
        buttonLabel: "Draft Follow-Up",
        icon: "logo-whatsapp",
        priority: 98 - index,
        targetId: job.id,
        targetType: "job",
        messageDraft: `Hi ${firstName(job.customerName || "there")}, just following up on approval for ${job.title}. Can I go ahead?`
      });
    });
    state.jobs.filter((job) => job.status === "Ready for Collection").slice(0, 2).forEach((job, index) => {
      cards.push({
        id: `collection-message-${job.id}`,
        kind: "customer_update",
        title: "Vehicle ready for collection",
        text: `${job.customerName || "This customer"} needs a collection message.`,
        buttonLabel: "Send Collection Message",
        icon: "car-outline",
        priority: 97 - index,
        targetId: job.id,
        targetType: "job",
        messageDraft: `Hi ${firstName(job.customerName || "there")}, your vehicle is ready for collection.`
      });
    });
  }

  if (isEnabled(templates, "follow_up_old_quotes")) {
    const waitDays = templates.find((template) => template.id === "follow_up_old_quotes")?.settings.days ?? 3;
    waitingQuoteDocuments.slice(0, 3).forEach((document, index) => {
      const age = Math.max(waitDays, daysBetween(document.issueDate));
      cards.push({
        id: `quote-follow-up-${document.id}`,
        kind: "quote_follow_up",
        title: "Follow up this quote",
        text: `This quote was sent ${age} day${age === 1 ? "" : "s"} ago and has not been accepted.`,
        buttonLabel: "Send Follow-Up",
        icon: "chatbubble-ellipses-outline",
        priority: 82 - index,
        targetId: document.id,
        targetType: "document",
        messageDraft: `Hi ${firstName(document.customerName)}, just following up on quote ${document.number}. Would you like me to go ahead?`
      });
    });
  }

  if (isEnabled(templates, "chase_unpaid_invoices")) {
    documents
      .filter((document) => isInvoice(document) && document.status === "overdue")
      .slice(0, 3)
      .forEach((document, index) => {
        cards.push({
          id: `overdue-invoice-${document.id}`,
          kind: "payment_reminder",
          title: "Payment reminder needed",
          text: `Invoice #${document.number} is overdue.`,
          buttonLabel: "Send Reminder",
          icon: "notifications-outline",
          priority: 110 - index,
          targetId: document.id,
          targetType: "document",
          messageDraft: `Hi ${firstName(document.customerName)}, friendly reminder that invoice ${document.number} is overdue. Please let me know when payment is made.`
        });
      });
  }

  const nextJob = jobsToday.find((job) => job.status !== "Completed" && job.status !== "Paid");
  if (nextJob) {
    cards.push({
      id: `next-job-${nextJob.id}`,
      kind: "view_job",
      title: "Next job starts soon",
      text: `${nextJob.title} is scheduled for today.`,
      buttonLabel: "View Job",
      icon: "calendar-outline",
      priority: 76,
      targetId: nextJob.id,
      targetType: "job"
    });
  }

  if (isEnabled(templates, "update_customers")) {
    state.jobs
      .filter((job) => job.status !== "New" && job.latestUpdate !== "Customer updated.")
      .slice(0, 2)
      .forEach((job, index) => {
        cards.push({
          id: `customer-update-${job.id}`,
          kind: "customer_update",
          title: "Update customer",
          text: "This job changed status but the customer was not updated.",
          buttonLabel: "Send Update",
          icon: "logo-whatsapp",
          priority: 70 - index,
          targetId: job.id,
          targetType: "job",
          messageDraft: `Hi ${firstName(job.customerName || "there")}, quick update: your job is now ${job.status.toLowerCase()}.`
        });
      });
  }

  if (isEnabled(templates, "customer_follow_up")) {
    const inactiveCustomer = inactiveCustomers[0];
    if (inactiveCustomer) {
      cards.push({
        id: `inactive-customer-${inactiveCustomer.id}`,
        kind: "customer_follow_up",
        title: "Follow up with customer",
        text: `${inactiveCustomer.name} has not booked again in ${inactiveDays} days.`,
        buttonLabel: "Message Client",
        icon: "person-add-outline",
        priority: 62,
        targetId: inactiveCustomer.id,
        targetType: "customer",
        messageDraft: `Hi ${firstName(inactiveCustomer.name)}, just checking in. Do you need help with anything this month?`
      });
    }
  }

  const sortedCards = cards.sort((a, b) => b.priority - a.priority).slice(0, 6);

  return {
    cards: sortedCards,
    moneyWaiting: unpaidTotal + waitingQuoteTotal + completedJobsNotInvoicedTotal,
    unpaidTotal,
    waitingQuoteTotal,
    completedJobsNotInvoicedTotal,
    unpaidInvoices: documents.filter(isUnpaidDocument).length + state.invoices.filter((invoice) => invoice.status === "Unpaid").length,
    quotesWaiting,
    clientsToFollowUp: inactiveCustomers.length,
    jobsWithNoUpdate,
    scheduledJobsWithNoReminder,
    completedJobsNotInvoiced: completedJobsNotInvoiced.length,
    jobsToday: jobsToday.length
  };
}
