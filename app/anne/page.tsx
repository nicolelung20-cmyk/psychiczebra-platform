"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

type Agent = { id: string; name: string; provider?: string; status: string; capabilities?: Record<string, unknown> };
type Project = { id: string; name: string; source?: string; url?: string; status: string; metadata?: Record<string, unknown> };
type Job = { id: string; status: string; priority: number; job_type: string; input?: Record<string, unknown>; output?: Record<string, unknown>; error?: string | null; created_at: string };
type Approval = { id: string; action: string; target?: string; status: string; created_at: string };
type Snapshot = { agents: Agent[]; projects: Project[]; jobs: Job[]; approvals: Approval[]; audit: Array<Record<string, unknown>>; skills: Array<Record<string, unknown>>; connections: Array<Record<string, unknown>>; heartbeats: Array<Record<string, unknown>> };

const panel: React.CSSProperties = { border: "1px solid rgba(148,163,184,.22)", borderRadius: 16, padding: 16, background: "rgba(148,163,184,.055)" };
const field: React.CSSProperties = { width: "100%", borderRadius: 10, border: "1px solid rgba(148,163,184,.32)", background: "rgba(15,23,42,.55)", color: "inherit", padding: "11px 12px", minHeight: 42 };
const button: React.CSSProperties = { border: "1px solid rgba(148,163,184,.35)", borderRadius: 10, padding: "10px 14px", fontWeight: 700, cursor: "pointer", background: "rgba(148,163,184,.12)", color: "inherit" };

export default function AnneExecutivePage() {
  const [email, setEmail] = useState("nicolelung20@gmail.com");
  const [authMessage, setAuthMessage] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  const [status, setStatus] = useState("Connecting");
  const [busy, setBusy] = useState(false);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [task, setTask] = useState("");
  const [agentName, setAgentName] = useState("Command Orchestrator");
  const [priority, setPriority] = useState("70");
  const [selectedProject, setSelectedProject] = useState("");
  const [plan, setPlan] = useState("");
  const [reviewText, setReviewText] = useState<Record<string, string>>({});

  const supabase = useCallback(() => createBrowserClient(SUPABASE_URL, SUPABASE_KEY), []);

  const request = useCallback(async (body?: Record<string, unknown>) => {
    const client = supabase();
    const { data } = await client.auth.getSession();
    if (!data.session) throw new Error("Owner sign-in is required.");
    const response = await fetch(SUPABASE_URL + "/functions/v1/anne-executive", {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + data.session.access_token,
        apikey: SUPABASE_KEY,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.ok === false) throw new Error(result.detail || result.error || result.message || "ANNE request failed.");
    return result;
  }, [supabase]);

  const refresh = useCallback(async () => {
    try {
      const client = supabase();
      const { data } = await client.auth.getSession();
      if (!data.session) {
        setSessionReady(false);
        setStatus("Sign-in required");
        return;
      }
      setSessionReady(true);
      const result = await request();
      setSnapshot(result as Snapshot);
      setStatus("Executive service connected");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Backend unavailable");
    }
  }, [request, supabase]);

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => { void refresh(); }, 0);
    const client = supabase();
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (session) refresh();
      else { setSessionReady(false); setSnapshot(null); setStatus("Sign-in required"); }
    });
    return () => {
      window.clearTimeout(refreshTimer);
      data.subscription.unsubscribe();
    };
  }, [refresh, supabase]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setAuthMessage("");
    try {
      const { error } = await supabase().auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin + "/anne" },
      });
      setAuthMessage(error ? error.message : "Secure sign-in link sent. Open it from your email on this device.");
    } catch (error) {
      setAuthMessage(error instanceof Error ? error.message : "Could not request sign-in.");
    } finally { setBusy(false); }
  }

  async function dispatch(event: FormEvent) {
    event.preventDefault();
    if (!task.trim()) return;
    setBusy(true);
    try {
      const result = await request({ action: "dispatch", task: task.trim(), agentName, priority: Number(priority) });
      setTask("");
      setStatus(result.message || "Task recorded");
      await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Dispatch failed"); }
    finally { setBusy(false); }
  }

  async function savePlan(event: FormEvent) {
    event.preventDefault();
    if (!selectedProject || !plan.trim()) return;
    setBusy(true);
    try {
      const result = await request({ action: "plan", projectId: selectedProject, plan: plan.trim() });
      setPlan("");
      setStatus(result.message || "Plan saved");
      await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Plan update failed"); }
    finally { setBusy(false); }
  }

  async function resolveApproval(approvalId: string, decision: "approved" | "rejected") {
    setBusy(true);
    try {
      const result = await request({ action: "approval", approvalId, decision });
      setStatus(result.message || "Approval updated");
      await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Approval update failed"); }
    finally { setBusy(false); }
  }

  async function reviewJob(jobId: string) {
    const review = (reviewText[jobId] ?? "").trim();
    if (!review) return;
    setBusy(true);
    try {
      const result = await request({ action: "review", jobId, review });
      setReviewText((current) => ({ ...current, [jobId]: "" }));
      setStatus(result.message || "Review recorded");
      await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Review failed"); }
    finally { setBusy(false); }
  }

  async function requestDeployment(event: FormEvent) {
    event.preventDefault();
    if (!task.trim()) return;
    setBusy(true);
    try {
      const result = await request({ action: "deployment", task: task.trim(), priority: Number(priority) });
      setTask("");
      setStatus(result.message || "Deployment request held for approval");
      await refresh();
    } catch (error) { setStatus(error instanceof Error ? error.message : "Deployment request failed"); }
    finally { setBusy(false); }
  }

  const jobs = snapshot?.jobs ?? [];
  const queued = jobs.filter((job) => job.status === "queued").length;
  const running = jobs.filter((job) => job.status === "running").length;
  const failed = jobs.filter((job) => job.status === "failed").length;

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", padding: "28px 18px 56px", color: "var(--foreground, #e5e7eb)" }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 22 }}>
        <div>
          <div style={{ letterSpacing: 3, fontSize: 11, opacity: .65 }}>ELEVAT · EXECUTIVE OPERATIONS</div>
          <h1 style={{ fontSize: 34, lineHeight: 1.1, margin: "8px 0" }}>ANNE</h1>
          <p style={{ margin: 0, opacity: .7 }}>Executive authority · priorities · departments · agent fleet · delivery</p>
        </div>
        <div style={{ ...panel, minWidth: 230, padding: "10px 14px" }}>
          <div style={{ fontSize: 11, opacity: .6, marginBottom: 5 }}>SYSTEM STATUS</div>
          <div aria-live="polite" style={{ fontWeight: 700, fontSize: 13 }}>{status}</div>
        </div>
      </header>

      {sessionReady && !snapshot && (
        <section style={{ ...panel, maxWidth: 700, margin: "0 auto 20px" }}>
          <h2 style={{ marginTop: 0 }}>ANNE service unavailable</h2>
          <p style={{ opacity: .78 }}>{status}</p>
          <button style={button} disabled={busy} onClick={refresh}>Retry connection</button>
        </section>
      )}

      {!sessionReady && (
        <section style={{ ...panel, maxWidth: 540, margin: "0 auto 20px" }}>
          <h2 style={{ marginTop: 0 }}>Owner authentication</h2>
          <p style={{ opacity: .72, fontSize: 14 }}>ANNE&apos;s executive controls are restricted to the verified owner account.</p>
          <form onSubmit={signIn} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input style={{ ...field, flex: "1 1 220px" }} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Owner email" />
            <button style={button} disabled={busy}>Send secure link</button>
          </form>
          {authMessage && <p style={{ fontSize: 13, opacity: .8 }}>{authMessage}</p>}
        </section>
      )}

      {sessionReady && snapshot && (
        <>
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))", gap: 10, marginBottom: 16 }}>
            {[
              ["AGENTS", String(snapshot.agents.length)],
              ["QUEUED", String(queued)],
              ["RUNNING", String(running)],
              ["FAILED", String(failed)],
              ["PROJECTS", String(snapshot.projects.length)],
              ["APPROVALS", String(snapshot.approvals.filter((a) => a.status === "pending").length)],
            ].map(([label, value]) => <div key={label} style={panel}><div style={{ fontSize: 11, opacity: .6 }}>{label}</div><div style={{ fontSize: 27, fontWeight: 750, marginTop: 4 }}>{value}</div></div>)}
          </section>

          <section style={{ ...panel, marginBottom: 16 }}>
            <h2 style={{ marginTop: 0, fontSize: 19 }}>Executive task dispatch</h2>
            <form onSubmit={dispatch} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10 }}>
              <select style={field} value={agentName} onChange={(e) => setAgentName(e.target.value)}>
                {snapshot.agents.filter((a) => a.name !== "ANNE").map((agent) => <option key={agent.id} value={agent.name}>{agent.name} · {agent.status}</option>)}
              </select>
              <select style={field} value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="90">Critical priority · 90</option><option value="70">High priority · 70</option><option value="50">Normal priority · 50</option><option value="30">Low priority · 30</option>
              </select>
              <div style={{ gridColumn: "1 / -1" }}>
                <textarea style={{ ...field, minHeight: 92, resize: "vertical" }} value={task} onChange={(e) => setTask(e.target.value)} placeholder="Describe the outcome. ANNE assigns it to the selected specialist and records it in the shared queue." />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", gridColumn: "1 / -1" }}>
                <button style={button} disabled={busy || !task.trim()}>Assign work</button>
                <button style={button} type="button" disabled={busy || !task.trim()} onClick={() => requestDeployment(new Event("submit") as unknown as FormEvent)}>Request production deployment · approval required</button>
                <button style={{ ...button, marginLeft: "auto" }} type="button" onClick={refresh} disabled={busy}>Refresh operating state</button>
              </div>
            </form>
            <p style={{ fontSize: 12, opacity: .62, marginBottom: 0 }}>Queue acceptance is not completion. ANNE reports success only after a worker records a terminal result.</p>
          </section>

          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 12, marginBottom: 16 }}>
            <div style={panel}>
              <h2 style={{ marginTop: 0, fontSize: 18 }}>Agent fleet</h2>
              <div style={{ display: "grid", gap: 9 }}>
                {snapshot.agents.map((agent) => <div key={agent.id} style={{ display: "flex", justifyContent: "space-between", gap: 12, borderBottom: "1px solid rgba(148,163,184,.14)", paddingBottom: 8 }}>
                  <div><strong>{agent.name}</strong><div style={{ fontSize: 12, opacity: .6 }}>{agent.provider || "Local"} · {Object.keys(agent.capabilities ?? {}).slice(0, 3).join(", ")}</div></div>
                  <span style={{ fontSize: 12, opacity: .75 }}>{agent.status}</span>
                </div>)}
              </div>
            </div>
            <div style={panel}>
              <h2 style={{ marginTop: 0, fontSize: 18 }}>Project direction</h2>
              <form onSubmit={savePlan} style={{ display: "grid", gap: 9 }}>
                <select style={field} value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
                  <option value="">Select existing project</option>
                  {snapshot.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
                </select>
                <textarea style={{ ...field, minHeight: 104, resize: "vertical" }} value={plan} onChange={(e) => setPlan(e.target.value)} placeholder="Set or revise the executive plan for this project…" />
                <button style={button} disabled={busy || !selectedProject || !plan.trim()}>Save executive plan</button>
              </form>
              <div style={{ marginTop: 14, display: "grid", gap: 7 }}>
                {snapshot.projects.map((project) => {
                  const saved = (project.metadata as Record<string, any> | undefined)?.anneExecutivePlan;
                  return <div key={project.id} style={{ fontSize: 13, borderTop: "1px solid rgba(148,163,184,.14)", paddingTop: 8 }}><strong>{project.name}</strong><div style={{ opacity: .7 }}>{saved?.text || "No ANNE plan recorded yet."}</div></div>;
                })}
              </div>
            </div>
          </section>

          <section style={{ ...panel, marginBottom: 16 }}>
            <h2 style={{ marginTop: 0, fontSize: 18 }}>Owner approvals</h2>
            {snapshot.approvals.filter((a) => a.status === "pending").length === 0 && <p style={{ opacity: .65 }}>No pending approvals.</p>}
            {snapshot.approvals.filter((a) => a.status === "pending").map((approval) => <div key={approval.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, borderTop: "1px solid rgba(148,163,184,.14)", padding: "10px 0" }}>
              <div style={{ flex: "1 1 260px" }}><strong>{approval.target || "Action"}</strong><div style={{ fontSize: 13, opacity: .7 }}>{approval.action}</div></div>
              <button style={button} disabled={busy} onClick={() => resolveApproval(approval.id, "approved")}>Approve</button>
              <button style={button} disabled={busy} onClick={() => resolveApproval(approval.id, "rejected")}>Reject</button>
            </div>)}
          </section>

          <section style={panel}>
            <h2 style={{ marginTop: 0, fontSize: 18 }}>Shared work queue & deliverable review</h2>
            {jobs.length === 0 && <p style={{ opacity: .65 }}>No owner tasks recorded yet.</p>}
            <div style={{ display: "grid", gap: 12 }}>
              {jobs.map((job) => <article key={job.id} style={{ borderTop: "1px solid rgba(148,163,184,.14)", paddingTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <strong>{String(job.input?.assignedAgent ?? job.input?.routedAgent ?? job.job_type)}</strong>
                  <span style={{ fontSize: 12, opacity: .7 }}>{job.status} · priority {job.priority}</span>
                </div>
                <p style={{ fontSize: 13, opacity: .78, whiteSpace: "pre-wrap" }}>{String(job.input?.command ?? job.input?.prompt ?? job.input?.message ?? "")}</p>
                {job.output && <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 12, opacity: .8 }}>{String(job.output.text ?? job.output.message ?? JSON.stringify(job.output))}</pre>}
                {job.error && <p style={{ color: "#fca5a5", fontSize: 12 }}>{job.error}</p>}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input style={{ ...field, flex: "1 1 220px" }} value={reviewText[job.id] ?? ""} onChange={(e) => setReviewText((current) => ({ ...current, [job.id]: e.target.value }))} placeholder="Record a review or next instruction…" />
                  <button style={button} disabled={busy || !(reviewText[job.id] ?? "").trim()} onClick={() => reviewJob(job.id)}>Record review</button>
                </div>
              </article>)}
            </div>
          </section>

          <p style={{ fontSize: 12, opacity: .55, marginTop: 16 }}>Authority: company priorities, agent routing, queue coordination, project plans, reviews and reporting. Spending, financial transactions, live trading, credential/security changes, irreversible actions and production deployments remain approval-gated. Worker scheduling and model inference are reported separately from queue acceptance.</p>
        </>
      )}
    </main>
  );
}
