import { HelpArticle } from "@/src/types/help";

export const helpArticles: HelpArticle[] = [
  {
    id: "business_logo",
    title: "What logo should I upload?",
    shortDescription: "Use the clearest version of your business logo so Pocket OS can make it look good in the app, quotes, invoices, and public profile.",
    whyItMatters: "A clean logo helps customers recognise your business and makes your quotes, invoices, booking links, and profile look more professional.",
    steps: [
      "Choose a JPEG, PNG, or WebP logo if you have one.",
      "Use a square or wide version that is not blurry.",
      "If your logo has a transparent background, PNG usually works best.",
      "Preview it in Pocket OS before saving.",
      "If it looks too small or cropped, use the fit, background, and padding controls.",
      "You can replace or remove the logo later in Business Details."
    ],
    example: "A clear logo can appear on your Home screen, customer portal, public business profile, quotes, and invoices.",
    tip: "If you only have a WhatsApp image or screenshot, you can still upload it, but a proper logo file will usually look sharper.",
    relatedFields: ["Business logo", "Public Business Profile", "Quotes", "Invoices"],
    lastUpdated: "2026-06-17"
  },
  {
    id: "google_review_link",
    title: "How to get your Google review link",
    shortDescription: "Your Google review link lets customers quickly leave a review for your business.",
    whyItMatters: "Reviews help new customers trust your business and make it easier to ask happy customers for feedback after a completed job.",
    steps: [
      "Open Google on your phone or computer.",
      "Search for your business name.",
      "Make sure you are signed into the Google account that manages your Business Profile.",
      "Open your Business Profile.",
      "Look for \"Ask for reviews\" or \"Get more reviews\".",
      "Copy the review link.",
      "Come back to Pocket OS and paste it into the Google review link field."
    ],
    example: "After completing a job, Pocket OS can send your customer a message with this link so they can leave a review.",
    warning: "Only ask real customers for honest reviews. Do not offer discounts, payments, gifts, or rewards in exchange for reviews.",
    relatedFields: ["Google review link", "Review requests"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "whatsapp_number",
    title: "Which WhatsApp number should I use?",
    shortDescription: "Use the number your customers already contact you on.",
    steps: [
      "Enter your WhatsApp number.",
      "Use your country code if possible.",
      "Example for South Africa: +27 82 123 4567.",
      "Pocket OS will use this number for customer contact buttons and messages."
    ],
    relatedFields: ["WhatsApp number", "Customer messages"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "public_business_profile",
    title: "What is my public business profile?",
    shortDescription: "Your public business profile is a simple page you can share with customers.",
    whyItMatters: "Customers can see your services, contact details, area served, and request work from you.",
    steps: [
      "Add your business name.",
      "Add your logo.",
      "Add your services.",
      "Add your WhatsApp number.",
      "Tap Preview.",
      "Share the link with customers."
    ],
    relatedFields: ["Public link", "Business slug", "Services", "Area served"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "invoice_terms",
    title: "What are invoice terms?",
    shortDescription: "Invoice terms tell the customer when and how to pay.",
    steps: [
      "Choose when payment is due.",
      "Add banking/payment instructions.",
      "Keep it simple.",
      "Use the same terms on every invoice."
    ],
    example: "Payment due within 7 days.",
    relatedFields: ["Invoice terms", "Payment instructions", "Due date"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "vat_tax_invoice",
    title: "Should I turn on tax invoices?",
    shortDescription: "Only use tax invoice settings if your business is registered for VAT or needs formal tax invoices.",
    steps: [
      "If you are not sure, leave this off.",
      "Ask your accountant or tax practitioner.",
      "Turn it on only when your business needs VAT/tax invoice details."
    ],
    warning: "Pocket OS can help you create invoices, but it does not replace a registered accountant or tax practitioner.",
    relatedFields: ["VAT registered", "Tax invoice", "VAT number"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "money_waiting",
    title: "What is Money Waiting?",
    shortDescription: "Money Waiting shows work that could still bring money in.",
    whyItMatters: "It helps you spot unpaid invoices, old quotes, completed jobs not invoiced, and customers who need reminders.",
    steps: [
      "Check unpaid and overdue invoices.",
      "Check completed jobs that still need invoices.",
      "Follow up quotes that have been sent.",
      "Remind customers who need a payment or booking follow-up."
    ],
    example: "If you completed a job but forgot to send the invoice, Pocket OS may show that money as waiting.",
    relatedFields: ["Money Waiting", "Unpaid invoices", "Completed jobs not invoiced", "Quotes not followed up"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "csv_import",
    title: "What is a CSV import?",
    shortDescription: "A CSV file is a spreadsheet file that can help you bring old customers or jobs into Pocket OS.",
    steps: [
      "Export your customer list from your old system or spreadsheet.",
      "Save it as CSV.",
      "Upload it into Pocket OS.",
      "Check the preview.",
      "Confirm the import."
    ],
    warning: "Always check the preview before importing.",
    relatedFields: ["CSV file", "Excel file", "Column mapping", "Duplicate detection"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "quick_automation",
    title: "What is a quick automation?",
    shortDescription: "A quick automation is a small custom workflow Pine X Systems can set up for your business.",
    whyItMatters: "It can save you repeated admin work without turning Pocket OS into complicated software.",
    steps: [
      "Choose the repeated task you want help with.",
      "Explain how you do it now.",
      "Send the request to Pine X Systems.",
      "Pine X Systems reviews the workflow and gives setup guidance."
    ],
    example: "Automatic quote follow-ups, payment reminders, customer updates, booking reminders, reports, and custom imports.",
    tip: "Quick automations start from R2,500 once-off. Custom integrations start from R5,000 once-off.",
    relatedFields: ["Quick automation", "Custom integration", "Setup fee"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "ai_settings",
    title: "What do the AI settings mean?",
    shortDescription: "AI settings show whether Pine X Assistant is using demo mode, local AI, or a connected Pine X AI gateway.",
    steps: [
      "Demo AI means the app can show example answers.",
      "Ollama means local AI is running on your own computer.",
      "Gateway mode means Pocket OS is prepared to connect through a backend.",
      "If the status is offline, the app still works without AI."
    ],
    relatedFields: ["Demo AI", "Ollama", "Gateway mode", "Model", "Connection status"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "referral_link",
    title: "What is my referral link?",
    shortDescription: "Your referral link lets you invite another business owner to Pocket OS.",
    whyItMatters: "When referral tracking is connected, rewards can be matched back to your business.",
    steps: [
      "Open Invite & Earn.",
      "Share your referral link with another business owner.",
      "When they join and become a paying user, the reward can be tracked later.",
      "For now, this is saved locally until the backend is connected."
    ],
    relatedFields: ["Referral link", "Reward status", "Founding 100"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "webhook",
    title: "What is a webhook?",
    shortDescription: "A webhook is a safe way for Pocket OS to tell another system that something happened.",
    whyItMatters: "Webhooks can help power custom automations, but they must be set up carefully so private data and secrets are protected.",
    steps: [
      "Choose which event should trigger the webhook.",
      "Keep the webhook secret on the backend, not in the mobile app.",
      "Send only a safe preview of the event.",
      "Test the workflow before using it with real customers."
    ],
    warning: "Do not put webhook secrets or provider API keys inside the mobile app.",
    relatedFields: ["Webhook", "n8n", "Automation"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "payment_link",
    title: "What is a payment link?",
    shortDescription: "A payment link lets a customer pay using a payment provider instead of manual EFT.",
    steps: [
      "Choose a payment provider.",
      "Connect it through a secure backend setup.",
      "Add the payment link to invoices.",
      "Use payment webhooks later to update paid status."
    ],
    warning: "Payment provider secrets must never be stored in the mobile app.",
    relatedFields: ["Payment link", "Manual EFT", "Invoice payment"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "accountant_export",
    title: "What is an accountant export?",
    shortDescription: "An accountant export is a clean pack of business records your accountant can review.",
    steps: [
      "Choose the records to export.",
      "Check the preview.",
      "Export only your own business data.",
      "Send the pack to your accountant."
    ],
    relatedFields: ["Accountant export", "CSV export", "Data export"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "calendar_sync",
    title: "What is calendar sync?",
    shortDescription: "Calendar sync helps jobs appear on a calendar so you do not forget them.",
    steps: [
      "Add a date and time to the job.",
      "Export or add it to your phone calendar.",
      "Future Google Calendar sync will need secure backend OAuth.",
      "Do not store OAuth tokens in the mobile app for production."
    ],
    relatedFields: ["Calendar sync", "Google Calendar", "Job reminders"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "oauth_connection",
    title: "What is an OAuth connection?",
    shortDescription: "OAuth lets apps connect without sharing your password.",
    whyItMatters: "It is safer than typing provider passwords into another app, but tokens must be stored securely on the backend.",
    steps: [
      "Choose the tool you want to connect.",
      "Sign in on the provider's official screen.",
      "The backend stores the secure token.",
      "Pocket OS only shows connection status."
    ],
    warning: "OAuth tokens and provider secrets must not be stored in mobile local storage.",
    relatedFields: ["OAuth", "Xero", "Zoho", "Google Business Profile"],
    lastUpdated: "2026-06-02"
  },
  {
    id: "integration_status",
    title: "What do integration statuses mean?",
    shortDescription: "Integration status tells you whether a tool is ready, connected, coming soon, or needs setup.",
    steps: [
      "Available means you can use it now.",
      "Connected means it is set up for your business.",
      "Coming soon means it is planned but not ready.",
      "Request this means Pine X Systems can review it as a custom integration.",
      "Pro only means it needs a paid plan or backend setup."
    ],
    relatedFields: ["Integration status", "Connected", "Coming soon"],
    lastUpdated: "2026-06-02"
  }
];

export function getHelpArticle(id: string) {
  return helpArticles.find((article) => article.id === id);
}

export function findHelpArticleForQuestion(question: string) {
  const text = question.toLowerCase();
  if (text.includes("logo") || text.includes("business image") || text.includes("brand image")) return getHelpArticle("business_logo");
  if (text.includes("google") || text.includes("review link")) return getHelpArticle("google_review_link");
  if (text.includes("money waiting")) return getHelpArticle("money_waiting");
  if (text.includes("csv") || text.includes("import") || text.includes("spreadsheet")) return getHelpArticle("csv_import");
  if (text.includes("vat") || text.includes("tax invoice")) return getHelpArticle("vat_tax_invoice");
  if (text.includes("whatsapp")) return getHelpArticle("whatsapp_number");
  if (text.includes("public profile") || text.includes("business profile") || text.includes("slug")) return getHelpArticle("public_business_profile");
  if (text.includes("invoice terms") || text.includes("payment terms")) return getHelpArticle("invoice_terms");
  if (text.includes("automation")) return getHelpArticle("quick_automation");
  if (text.includes("ai setting") || text.includes("ollama") || text.includes("gateway")) return getHelpArticle("ai_settings");
  if (text.includes("referral") || text.includes("founding")) return getHelpArticle("referral_link");
  if (text.includes("webhook") || text.includes("n8n")) return getHelpArticle("webhook");
  if (text.includes("payment link")) return getHelpArticle("payment_link");
  if (text.includes("accountant export")) return getHelpArticle("accountant_export");
  if (text.includes("calendar")) return getHelpArticle("calendar_sync");
  if (text.includes("oauth") || text.includes("xero") || text.includes("zoho") || text.includes("sage")) return getHelpArticle("oauth_connection");
  return undefined;
}

export function helpArticleToPlainText(article: HelpArticle) {
  return [
    article.shortDescription,
    article.whyItMatters ? `Why it matters: ${article.whyItMatters}` : "",
    article.steps?.length ? `Steps:\n${article.steps.map((step, index) => `${index + 1}. ${step}`).join("\n")}` : "",
    article.example ? `Example: ${article.example}` : "",
    article.warning ? `Important: ${article.warning}` : "",
    article.tip ? `Tip: ${article.tip}` : ""
  ].filter(Boolean).join("\n\n");
}
