"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  adminSession,
  automationRequests,
  hasAdminAccess,
  quoteDraft,
  whatsAppReply,
  type AutomationStatus,
  type InternalNote
} from "../../adminData";

const automationStatuses: AutomationStatus[] = ["submitted", "reviewing", "quoted", "deposit_paid", "in_progress", "completed", "declined"];

export default function AutomationRequestDetail() {
  const params = useParams<{ id: string }>();
  const request = automationRequests.find((item) => item.id === params.id);
  const [status, setStatus] = useState<AutomationStatus>(request?.status ?? "submitted");
  const [notes, setNotes] = useState<InternalNote[]>(request?.notes ?? []);
  const [newNote, setNewNote] = useState("");
  const [copyState, setCopyState] = useState("Ready");

  const quote = useMemo(() => (request ? quoteDraft({ ...request, status }) : ""), [request, status]);
  const reply = useMemo(() => (request ? whatsAppReply({ ...request, status }) : ""), [request, status]);

  if (!hasAdminAccess()) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Admin only</p>
          <h1 className="mt-4 text-3xl font-semibold">Access restricted</h1>
          <p className="mt-4 text-white/70">This detail screen is only available to Pine X Systems internal users.</p>
          <Link className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950" href="/">
            Go to site
          </Link>
        </div>
      </main>
    );
  }

  if (!request) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-rose-300">Not found</p>
          <h1 className="mt-4 text-3xl font-semibold">Automation request not found</h1>
          <p className="mt-4 text-white/70">The request may have been removed or the link may be incorrect.</p>
          <Link className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950" href="/admin">
            Back to admin
          </Link>
        </div>
      </main>
    );
  }

  const requestId = request.id;

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(`${label} copied`);
    } catch {
      setCopyState("Copy failed");
    }
  }

  function addNote() {
    const cleanNote = newNote.trim();
    if (!cleanNote) {
      return;
    }

    const now = new Date().toISOString();
    setNotes((current) => [
      ...current,
      {
        id: `note-${Date.now()}`,
        adminUserId: adminSession.id,
        entityType: "custom_automation_request",
        entityId: requestId,
        note: cleanNote,
        createdAt: now,
        updatedAt: now
      }
    ]);
    setNewNote("");
  }

  return (
    <main className="min-h-screen bg-[#f5f4f0] text-slate-950">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-6 md:px-8">
        <header className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-xl shadow-slate-950/10">
          <Link className="text-sm font-semibold text-white/70 hover:text-white" href="/admin">
            Back to Admin Dashboard
          </Link>
          <div className="mt-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <StatusPill status={status} />
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-white/70">{request.urgency}</span>
              </div>
              <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">{request.title}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-white/70">
                {request.business} requested help from Pine X Systems to make Pocket OS fit their business workflow.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 text-sm text-white/80">
              <p className="font-semibold text-white">Safe admin view</p>
              <p className="mt-1">No secrets, bank details, private documents, or raw AI prompts are shown here.</p>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-4">
          <Metric label="Business" value={request.business} />
          <Metric label="Budget range" value={request.budgetRange} />
          <Metric label="Estimated price" value={request.estimatedPrice} />
          <Metric label="Quote status" value={request.quoteStatus.replace("_", " ")} />
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Panel title="Request Details">
            <div className="space-y-5 text-sm leading-6 text-slate-700">
              <Info label="What they want automated" value={request.description} />
              <Info label="Where in Pocket OS" value={request.locationInApp} />
              <Info label="Current process" value={request.currentProcess} />
              <Info label="How often this happens" value={request.frequency} />
              <Info label="Submitted" value={request.createdDate} />
              <Info label="Backend ready status" value="Prepared for POST /custom-automation-requests once production backend is connected." />
            </div>
          </Panel>

          <Panel title="Contact & Status">
            <div className="space-y-4">
              <Info label="Contact name" value={request.contactName} />
              <Info label="WhatsApp" value={request.whatsapp} />
              <Info label="Email" value={request.email} />
              <Info label="User info" value={request.userInfo} />
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Status</span>
                <select
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-slate-900"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AutomationStatus)}
                >
                  {automationStatuses.map((item) => (
                    <option key={item} value={item}>
                      {item.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Panel>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Panel title="Internal Notes">
            <div className="space-y-3">
              {notes.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No internal notes yet. Add context for support, billing, or build handover.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <p className="text-sm leading-6 text-slate-800">{note.note}</p>
                    <p className="mt-2 text-xs font-semibold text-slate-500">Added by {note.adminUserId} on {new Date(note.createdAt).toLocaleString()}</p>
                  </div>
                ))
              )}
              <textarea
                className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-slate-900"
                placeholder="Add an internal note. Keep it safe and do not paste private documents or secrets."
                value={newNote}
                onChange={(event) => setNewNote(event.target.value)}
              />
              <button className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white" onClick={addNote}>
                Add Note
              </button>
            </div>
          </Panel>

          <Panel title="Pine X Reply Tools">
            <div className="space-y-4">
              <MessageBlock title="WhatsApp Reply" text={reply} />
              <MessageBlock title="Quote Draft" text={quote} />
              <div className="flex flex-wrap gap-3">
                <button className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white" onClick={() => copyText("WhatsApp reply", reply)}>
                  Copy WhatsApp Reply
                </button>
                <button className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900" onClick={() => copyText("Quote draft", quote)}>
                  Generate Quote Draft
                </button>
              </div>
              <p className="text-sm font-semibold text-slate-500">{copyState}</p>
            </div>
          </Panel>
        </section>
      </div>
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] border border-black/5 bg-white p-5 shadow-sm shadow-slate-950/5">
      <h2 className="text-xl font-semibold tracking-tight text-slate-950">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.5rem] border border-black/5 bg-white p-5 shadow-sm shadow-slate-950/5">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-3 text-xl font-semibold tracking-tight text-slate-950">{value}</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm leading-6 text-slate-800">{value}</p>
    </div>
  );
}

function MessageBlock({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-6 text-slate-700">{text}</pre>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const tone = status === "completed" ? "bg-emerald-400 text-emerald-950" : status === "declined" ? "bg-rose-300 text-rose-950" : "bg-amber-300 text-amber-950";
  return <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] ${tone}`}>{status.replace("_", " ")}</span>;
}
