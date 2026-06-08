"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  adminSettings,
  automationRequests,
  betaInterviewNotes,
  betaUsers,
  businesses,
  hasAdminAccess,
  integrationRequests,
  publicProfiles,
  recentActivity,
  safeErrors,
  supportReports,
  users,
  whatsAppReply,
  type AutomationStatus
} from "./adminData";

const sections = [
  "Overview",
  "Users",
  "Businesses",
  "Subscriptions",
  "Custom Automation Requests",
  "Integration Requests",
  "Support Reports",
  "Beta Users",
  "Founding 100",
  "Public Business Profiles",
  "AI Gateway Health",
  "App Health / Errors",
  "Settings"
];

const automationStatuses: AutomationStatus[] = ["submitted", "reviewing", "quoted", "deposit_paid", "in_progress", "completed", "declined"];
const supportStatuses = ["new", "investigating", "waiting_on_user", "fixed", "closed"] as const;
const integrationStatuses = ["submitted", "reviewing", "planned", "quoted", "building", "completed", "declined"] as const;

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [automationState, setAutomationState] = useState(() => automationRequests);
  const [integrationState, setIntegrationState] = useState(() => integrationRequests);
  const [supportState, setSupportState] = useState(() => supportReports);
  const [betaUserState, setBetaUserState] = useState(() => betaUsers);
  const [foundingUsers, setFoundingUsers] = useState(() => users.filter((user) => user.founding100));
  const [aiResult, setAiResult] = useState("Not tested");
  const [aiBusy, setAiBusy] = useState(false);

  const metrics = useMemo(() => {
    const payingUsers = users.filter((user) => user.plan !== "Free").length;
    const freeUsers = users.filter((user) => user.plan === "Free").length;
    return [
      ["Total users", users.length],
      ["Active businesses", businesses.filter((business) => business.status === "active").length],
      ["Paying users", payingUsers],
      ["Free users", freeUsers],
      ["Founding 100 users", foundingUsers.length],
      ["Custom automation requests", automationState.length],
      ["Open support reports", supportState.filter((report) => !["fixed", "closed"].includes(report.status)).length],
      ["Active beta users", betaUserState.filter((user) => user.status === "active").length],
      ["Integration requests", integrationState.length],
      ["Monthly recurring revenue", "Placeholder"],
      ["Churn", "Placeholder"],
      ["AI status", aiResult === "Not tested" ? "Not tested" : aiResult]
    ];
  }, [aiResult, automationState.length, betaUserState, foundingUsers.length, integrationState.length, supportState]);

  if (!hasAdminAccess()) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Admin only</p>
          <h1 className="mt-4 text-3xl font-semibold">Access restricted</h1>
          <p className="mt-4 text-white/70">This dashboard is for Pine X Systems internal users only. Normal Pocket OS users cannot access admin tooling.</p>
        </div>
      </main>
    );
  }

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      alert(`${label} copied.`);
    } catch {
      alert(text);
    }
  }

  async function testGateway(path: "/health" | "/ai/status" | "/ai/test") {
    setAiBusy(true);
    const baseUrl = process.env.NEXT_PUBLIC_AI_GATEWAY_URL || "https://api.pinexsystems.co.za";
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method: path === "/ai/test" ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: path === "/ai/test" ? JSON.stringify({}) : undefined
      });
      const data = await response.json().catch(() => ({}));
      setAiResult(response.ok ? `OK ${data.model ?? data.service ?? ""}`.trim() : `Error ${data.error ?? response.status}`);
    } catch (error) {
      setAiResult(error instanceof Error ? error.message : "Gateway unavailable");
    } finally {
      setAiBusy(false);
    }
  }

  function markAutomation(id: string, status: AutomationStatus) {
    setAutomationState((items) => items.map((item) => item.id === id ? { ...item, status } : item));
  }

  function betaFollowUpMessage(user: typeof betaUsers[number]) {
    return [
      `Hi ${user.userName}, thanks for testing Pine X Pocket OS with ${user.businessName}.`,
      `You are ${user.checklistComplete}/${user.checklistTotal} through the beta checklist.`,
      "What felt confusing, broken, or valuable so far? Your feedback helps us improve Pocket OS before public launch."
    ].join("\n");
  }

  return (
    <main className="min-h-screen bg-[#f4f5f1] text-[#101512]">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="border-r border-slate-200 bg-[#101512] p-5 text-white">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Pine X Systems</p>
            <h1 className="mt-2 text-2xl font-semibold">Admin Dashboard</h1>
            <p className="mt-2 text-sm text-white/60">Internal operations only. No service-role keys in frontend.</p>
          </div>
          <nav className="grid gap-2">
            {sections.map((section) => (
              <button
                key={section}
                type="button"
                onClick={() => setActiveSection(section)}
                className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${activeSection === section ? "bg-white text-[#101512]" : "text-white/72 hover:bg-white/10 hover:text-white"}`}
              >
                {section}
              </button>
            ))}
          </nav>
        </aside>

        <section className="p-5 sm:p-8">
          <header className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">admin.pinexsystems.co.za ready</p>
              <h2 className="mt-2 text-3xl font-semibold">{activeSection}</h2>
              <p className="mt-2 text-slate-600">Support customers, quote automations, monitor AI, and manage launch users.</p>
            </div>
            <div className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">Role: admin</div>
          </header>

          {activeSection === "Overview" ? (
            <div className="grid gap-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map(([label, value]) => <MetricCard key={label} label={String(label)} value={String(value)} />)}
              </div>
              <Panel title="Recent activity">
                <div className="grid gap-3">
                  {recentActivity.map((activity) => <ActivityItem key={activity} text={activity} />)}
                </div>
              </Panel>
            </div>
          ) : null}

          {activeSection === "Users" ? (
            <Panel title="Users">
              <AdminTable
                headers={["Name", "Email", "Phone", "Business", "Plan", "Status", "Joined", "Last active", "Actions"]}
                rows={users.map((user) => [
                  user.name,
                  user.email,
                  user.phone,
                  user.business,
                  user.plan,
                  user.status,
                  user.joinedDate,
                  user.lastActive,
                  <div key={user.id} className="flex flex-wrap gap-2">
                    <SmallButton label="View user" />
                    <SmallButton label="View business" />
                    <SmallButton label="Subscription" />
                    <SmallButton label={user.betaTester ? "Beta tester" : "Mark beta"} />
                    <SmallButton label={user.founding100 ? "Founding 100" : "Mark Founding"} onClick={() => setFoundingUsers((current) => current.some((item) => item.id === user.id) ? current : [...current, { ...user, founding100: true }])} />
                  </div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Businesses" ? (
            <Panel title="Businesses">
              <AdminTable
                headers={["Business", "Owner", "Industry", "Plan", "Customers", "Jobs", "Invoices", "Automation requests", "Created", "Status", "Actions"]}
                rows={businesses.map((business) => [
                  business.businessName,
                  business.owner,
                  business.industry,
                  business.plan,
                  business.customersCount,
                  business.jobsCount,
                  business.invoicesCount,
                  business.automationRequests,
                  business.createdDate,
                  business.status,
                  <div key={business.id} className="flex flex-wrap gap-2"><SmallButton label="Summary" /><SmallButton label="Public profile" /><SmallButton label="Automation requests" /></div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Subscriptions" ? (
            <Panel title="Subscriptions">
              <AdminTable
                headers={["User", "Business", "Plan", "Status", "Price", "Provider", "Period", "Founding 100", "Actions"]}
                rows={users.map((user) => [
                  user.name,
                  user.business,
                  user.plan,
                  user.status,
                  user.plan === "Free" ? "R0" : user.plan === "Starter" ? "R99" : user.plan === "Team" ? "R399" : "R199 / founding override",
                  "mock",
                  "Current month placeholder",
                  user.founding100 ? "Yes" : "No",
                  <div key={user.id} className="flex flex-wrap gap-2"><SmallButton label="View" /><SmallButton label="Mark Founding" /><SmallButton label="Copy debug" onClick={() => copyText("Billing debug", JSON.stringify({ user: user.id, plan: user.plan, provider: "mock" }, null, 2))} /></div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Custom Automation Requests" ? (
            <Panel title="Custom Automation Request Pipeline">
              <p className="mb-4 text-sm text-slate-600">Pricing guidance: Quick automation from R2,500. Custom integration from R5,000. Full custom system from R10,000+.</p>
              <AdminTable
                headers={["Business", "Contact", "WhatsApp", "Request", "Budget", "Urgency", "Status", "Created", "Actions"]}
                rows={automationState.map((request) => [
                  request.business,
                  request.contactName,
                  request.whatsapp,
                  request.title,
                  request.budgetRange,
                  request.urgency,
                  <StatusPill key={`${request.id}-status`} value={request.status} />,
                  request.createdDate,
                  <div key={request.id} className="flex flex-wrap gap-2">
                    <Link className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white" href={`/admin/automation-requests/${request.id}`}>Open detail</Link>
                    <select className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold" value={request.status} onChange={(event) => markAutomation(request.id, event.target.value as AutomationStatus)}>
                      {automationStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <SmallButton label="Copy WhatsApp" onClick={() => copyText("WhatsApp reply", whatsAppReply(request))} />
                  </div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Integration Requests" ? (
            <Panel title="Integration Requests">
              <AdminTable
                headers={["Provider", "Business", "Reason", "Budget", "Urgency", "Status", "Actions"]}
                rows={integrationState.map((request) => [
                  request.provider,
                  request.business,
                  request.reason,
                  request.budget,
                  request.urgency,
                  <StatusPill key={request.id} value={request.status} />,
                  <div key={request.id} className="flex flex-wrap gap-2">
                    <select className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold" value={request.status} onChange={(event) => setIntegrationState((items) => items.map((item) => item.id === request.id ? { ...item, status: event.target.value as typeof request.status } : item))}>
                      {integrationStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <SmallButton label="Copy reply" onClick={() => copyText("Integration reply", `Hi, Pine X Systems can review your ${request.provider} integration request for ${request.business}. We will confirm scope, cost, and timing before any setup begins.`)} />
                    <SmallButton label="Link automation" />
                  </div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Support Reports" ? (
            <Panel title="Support Inbox">
              <AdminTable
                headers={["User", "Business", "Screen", "Issue", "Urgency", "Message", "Version", "Device", "Safe context", "Status", "Actions"]}
                rows={supportState.map((report) => [
                  report.user,
                  report.business,
                  report.screen,
                  report.issueType,
                  report.urgency,
                  report.message,
                  report.appVersion,
                  report.deviceInfo,
                  report.safeErrorContext,
                  <StatusPill key={report.id} value={report.status} />,
                  <div key={report.id} className="flex flex-wrap gap-2">
                    <select className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold" value={report.status} onChange={(event) => setSupportState((items) => items.map((item) => item.id === report.id ? { ...item, status: event.target.value as typeof report.status } : item))}>
                      {supportStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <SmallButton label="Copy reply" onClick={() => copyText("Support reply", `Hi ${report.user}, we are reviewing your ${report.screen} report. We will update you once we have a fix or next step.`)} />
                  </div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Beta Users" ? (
            <Panel title="Closed Beta Users">
              <p className="mb-4 text-sm text-slate-600">Track selected beta businesses without exposing private customer data. Checklist progress is count-based only.</p>
              <div className="mb-5 grid gap-4 sm:grid-cols-4">
                <MetricCard label="Beta users" value={String(betaUserState.length)} />
                <MetricCard label="Active" value={String(betaUserState.filter((user) => user.status === "active").length)} />
                <MetricCard label="Completed" value={String(betaUserState.filter((user) => user.status === "completed").length)} />
                <MetricCard label="Feedback received" value={String(betaUserState.reduce((sum, user) => sum + user.feedbackCount, 0))} />
              </div>
              <AdminTable
                headers={["Beta user", "Business", "Industry", "Progress", "Feedback", "Last active", "Plan", "Founding 100", "Status", "Actions"]}
                rows={betaUserState.map((user) => [
                  user.userName,
                  user.businessName,
                  user.industry,
                  `${user.checklistComplete}/${user.checklistTotal}`,
                  user.feedbackCount,
                  user.lastActiveAt,
                  user.plan,
                  user.founding100 ? "Yes" : "No",
                  <StatusPill key={`${user.id}-status`} value={user.status} />,
                  <div key={user.id} className="flex flex-wrap gap-2">
                    <SmallButton label="View feedback" onClick={() => copyText("Beta feedback summary", JSON.stringify({ userId: user.userId, businessId: user.businessId, feedbackCount: user.feedbackCount, notes: betaInterviewNotes.filter((note) => note.userId === user.userId) }, null, 2))} />
                    <SmallButton label={user.contacted ? "Contacted" : "Mark contacted"} onClick={() => setBetaUserState((items) => items.map((item) => item.id === user.id ? { ...item, contacted: true, updatedAt: new Date().toISOString() } : item))} />
                    <SmallButton label="Mark completed" onClick={() => setBetaUserState((items) => items.map((item) => item.id === user.id ? { ...item, status: "completed", checklistComplete: item.checklistTotal, updatedAt: new Date().toISOString() } : item))} />
                    <SmallButton label="Mark Founding 100" onClick={() => setBetaUserState((items) => items.map((item) => item.id === user.id ? { ...item, founding100: true, plan: "Founding 100", updatedAt: new Date().toISOString() } : item))} />
                    <SmallButton label="Copy WhatsApp" onClick={() => copyText("Beta follow-up", betaFollowUpMessage(user))} />
                  </div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Founding 100" ? (
            <Panel title="Founding 100">
              <div className="mb-5 grid gap-4 sm:grid-cols-3">
                <MetricCard label="Total Founding 100 users" value={String(foundingUsers.length)} />
                <MetricCard label="Available slots" value={`${Math.max(100 - foundingUsers.length, 0)} backend-enforced later`} />
                <MetricCard label="Referral count" value="Placeholder" />
              </div>
              <AdminTable
                headers={["User", "Business", "Joined", "Plan status", "Actions"]}
                rows={foundingUsers.map((user) => [
                  user.name,
                  user.business,
                  user.joinedDate,
                  user.status,
                  <div key={user.id} className="flex flex-wrap gap-2"><SmallButton label="Remove" onClick={() => setFoundingUsers((items) => items.filter((item) => item.id !== user.id))} /><SmallButton label="Referral progress" /></div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Public Business Profiles" ? (
            <Panel title="Public Business Profiles">
              <AdminTable
                headers={["Business", "Slug", "Published", "Plan", "Branding", "Created", "Actions"]}
                rows={publicProfiles.map((profile) => [
                  profile.business,
                  profile.slug,
                  profile.published ? "Published" : "Draft",
                  profile.plan,
                  profile.brandingEnabled ? "Enabled" : "Removed",
                  profile.createdDate,
                  <div key={profile.id} className="flex flex-wrap gap-2"><SmallButton label="View" /><SmallButton label="Copy link" onClick={() => copyText("Public link", `https://pocket.pinexsystems.co.za/b/${profile.slug}`)} /><SmallButton label="Flag" /><SmallButton label="Unpublish" /></div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "AI Gateway Health" ? (
            <Panel title="AI Gateway Health">
              <div className="grid gap-4 lg:grid-cols-3">
                <MetricCard label="Gateway status" value={aiResult} />
                <MetricCard label="Model" value="qwen3:8b" />
                <MetricCard label="Provider mode" value="gateway" />
                <MetricCard label="Error count" value="Placeholder" />
                <MetricCard label="Timeout count" value="Placeholder" />
                <MetricCard label="Rate limit count" value="Placeholder" />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <SmallButton label={aiBusy ? "Testing..." : "Test Gateway"} onClick={() => testGateway("/health")} />
                <SmallButton label="Test Generate" onClick={() => testGateway("/ai/test")} />
                <SmallButton label="Copy Debug Info" onClick={() => copyText("AI debug", JSON.stringify({ provider: "gateway", gatewayUrl: "public API domain", model: "qwen3:8b", result: aiResult }, null, 2))} />
              </div>
              <p className="mt-4 text-sm text-slate-600">Private Ollama URL, secrets, prompts, and customer data are intentionally not shown here.</p>
            </Panel>
          ) : null}

          {activeSection === "App Health / Errors" ? (
            <Panel title="App Health / Errors">
              <AdminTable
                headers={["Date", "Screen", "Severity", "User", "Business", "Safe summary", "Reviewed", "Actions"]}
                rows={safeErrors.map((error) => [
                  error.date,
                  error.screen,
                  error.severity,
                  error.user,
                  error.business,
                  error.summary,
                  error.reviewed ? "Yes" : "No",
                  <div key={error.id} className="flex flex-wrap gap-2"><SmallButton label="Mark reviewed" /><SmallButton label="Copy safe debug" onClick={() => copyText("Safe debug", JSON.stringify(error, null, 2))} /></div>
                ])}
              />
            </Panel>
          ) : null}

          {activeSection === "Settings" ? (
            <Panel title="Admin Settings">
              <div className="grid gap-3">
                {adminSettings.map((setting) => (
                  <div key={setting.label} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <span className="font-semibold">{setting.label}</span>
                    <span className="text-slate-600">{setting.value}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm text-slate-600">Feature flags should be backed by Supabase/backend config later. Sensitive admin actions must happen through backend endpoints.</p>
            </Panel>
          ) : null}
        </section>
      </div>
    </main>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="mb-5 text-xl font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function AdminTable({ headers, rows }: { headers: string[]; rows: Array<Array<React.ReactNode>> }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-[0.16em] text-slate-500">
            {headers.map((header) => <th key={header} className="whitespace-nowrap px-3 py-3 font-bold">{header}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-b border-slate-100 align-top">
              {row.map((cell, cellIndex) => <td key={cellIndex} className="min-w-32 px-3 py-4">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusPill({ value }: { value: string }) {
  return <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">{value.replace(/_/g, " ")}</span>;
}

function SmallButton({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-slate-900">
      {label}
    </button>
  );
}

function ActivityItem({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">{text}</div>
  );
}
