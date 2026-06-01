export type MessageDraftTemplate = {
  id: string;
  title: string;
  body: string;
};

export const messageDraftTemplates: MessageDraftTemplate[] = [
  {
    id: "job_confirmation",
    title: "Job confirmation",
    body: "Hi, confirming your booking. I will let you know when I am on the way."
  },
  {
    id: "job_started",
    title: "Job started",
    body: "Hi, quick update: I have started with your job and will keep you posted."
  },
  {
    id: "job_completed",
    title: "Job completed",
    body: "Hi, your job is complete. I will send the invoice shortly. Thank you."
  },
  {
    id: "quote_follow_up",
    title: "Quote follow-up",
    body: "Hi, just following up on the quote I sent. Would you like me to go ahead?"
  },
  {
    id: "payment_reminder",
    title: "Payment reminder",
    body: "Hi, friendly reminder that payment is still outstanding. Please let me know once payment has been made."
  },
  {
    id: "rebooking_old_client",
    title: "Rebooking old client",
    body: "Hi, just checking in. Do you need help with anything this month?"
  },
  {
    id: "thank_you",
    title: "Thank you message",
    body: "Hi, thank you for supporting my business. I appreciate it."
  },
  {
    id: "review_request",
    title: "Review request",
    body: "Hi, thanks again for choosing us. If you were happy with the work, a quick review would really help."
  }
];
