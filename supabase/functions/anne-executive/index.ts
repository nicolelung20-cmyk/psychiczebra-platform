import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const OWNER_EMAIL = "nicolelung20@gmail.com";
const db = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Content-Type": "application/json",
};
const out = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });

async function owner(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  if (!auth.startsWith("Bearer ")) return null;
  const { data, error } = await db.auth.getUser(auth.slice(7));
  const user = data?.user;
  if (error || !user || user.email?.toLowerCase() !== OWNER_EMAIL || !user.email_confirmed_at) return null;
  return user;
}
function needsApproval(text: string) {
  const sensitiveAction = /\b(spend|purchase|buy|payment|payout|transfer|withdraw|refund|charge|live trade|live trading|execute trade|place order|submit order|credential|secret|api key|security policy|delete|drop table|truncate|destroy|change billing)\b/i;
  const productionChange = /\b(?:production|prod)\b.{0,80}\b(?:deploy(?:ment)?|release|migration|change|update|delete)\b|\b(?:deploy(?:ment)?|release|migration|change|update|delete)\b.{0,80}\b(?:production|prod)\b/i;
  return sensitiveAction.test(text) || productionChange.test(text);
}
async function audit(userId: string, action: string, target: string | null, details: Record<string, unknown> = {}) {
  const { error } = await db.from("command_audit").insert({
    event_type: "anne.executive", actor: "ANNE", action, status: "recorded", target,
    details: { ownerId: userId, ...details },
  });
  if (error) throw error;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET" && req.method !== "POST") return out({ error: "Method not allowed" }, 405);
  try {
    const user = await owner(req);
    if (!user) return out({ error: "Owner authentication required" }, 403);
    if (req.method === "GET") {
      const [agents, projects, jobs, approvals, auditRows, skills, connections, heartbeats] = await Promise.all([
        db.from("command_agents").select("id,name,provider,status,capabilities,updated_at").order("name"),
        db.from("command_projects").select("id,name,source,url,status,metadata,updated_at").order("name"),
        db.from("agent_jobs").select("id,job_type,status,priority,input,output,error,created_at,started_at,finished_at,attempts,max_attempts").eq("owner_id", user.id).order("created_at", { ascending: false }).limit(40),
        db.from("command_approvals").select("id,action,target,status,details,created_at,resolved_at").eq("requested_by", user.id).order("created_at", { ascending: false }).limit(30),
        db.from("command_audit").select("id,event_type,actor,action,status,target,details,created_at").filter("details->>ownerId", "eq", user.id).order("created_at", { ascending: false }).limit(40),
        db.from("command_skills").select("id,name,source,enabled,metadata").order("name"),
        db.from("command_connections").select("id,name,kind,status").order("name"),
        db.from("command_agent_heartbeats").select("agent_id,status,checked_at,latency_ms").order("checked_at", { ascending: false }).limit(100),
      ]);
      const failed = [agents, projects, jobs, approvals, auditRows, skills, connections, heartbeats].find(x => x.error);
      if (failed?.error) return out({ error: "Executive snapshot unavailable", detail: failed.error.message }, 503);
      return out({ ok: true, user: { email: user.email }, agents: agents.data ?? [], projects: projects.data ?? [], jobs: jobs.data ?? [], approvals: approvals.data ?? [], audit: auditRows.data ?? [], skills: skills.data ?? [], connections: connections.data ?? [], heartbeats: heartbeats.data ?? [], generatedAt: new Date().toISOString() });
    }
    const body = await req.json().catch(() => ({}));
    const action = String(body.action ?? "");
    if (action === "dispatch" || action === "deployment") {
      const task = String(body.task ?? "").trim();
      if (!task || task.length > 4000) return out({ error: "Task must contain 1–4000 characters." }, 400);
      const agentName = action === "deployment" ? "Operator" : String(body.agentName ?? "Command Orchestrator");
      const { data: agent } = await db.from("command_agents").select("id,name").eq("name", agentName).maybeSingle();
      if (!agent) return out({ error: "Requested agent is not registered." }, 404);
      const approvalRequired = action === "deployment" || needsApproval(task);
      const priority = Math.max(1, Math.min(100, Math.round(Number(body.priority ?? 70) || 70)));
      const prompt = [
        "ANNE EXECUTIVE DISPATCH", "Assigned specialist: " + agent.name, "Priority: " + priority,
        "Operate within the existing ELEVAT systems and permissions.",
        "Do not claim execution or completion without runtime evidence.",
        "Do not spend money, transact, trade live, change credentials/security, or perform irreversible actions.",
        "Task: " + task,
      ].join("\n");
      const { data: job, error: jobError } = await db.from("agent_jobs").insert({
        owner_id: user.id, job_type: "command", status: approvalRequired ? "cancelled" : "queued", priority,
        input: { prompt, command: task, assignedAgent: agent.name, assignedAgentId: agent.id, assignedBy: "ANNE", approvalRequired },
      }).select("id,job_type,status,priority,input,created_at").single();
      if (jobError) return out({ error: "Could not create executive task", detail: jobError.message }, 503);
      let approval = null;
      if (approvalRequired) {
        const { data, error } = await db.from("command_approvals").insert({
          action: task, target: agent.name, requested_by: user.id, status: "pending",
          details: { jobId: job.id, ownerId: user.id, source: "ANNE", kind: action },
        }).select("id,action,target,status,created_at").single();
        if (error) return out({ error: "Task recorded but approval record failed", detail: error.message, job }, 503);
        approval = data;
      }
      await audit(user.id, action === "deployment" ? "deployment.requested" : "task.dispatched", job.id, { agent: agent.name, priority, approvalRequired, approvalId: approval?.id ?? null });
      return out({ ok: true, job, approval, message: approvalRequired ? "Recorded and held for owner approval; it is not in the worker queue yet." : "Recorded in the shared queue. Execution is not assumed." }, 202);
    }
    if (action === "approval") {
      const approvalId = String(body.approvalId ?? "");
      const decision = String(body.decision ?? "");
      if (!approvalId || !["approved", "rejected"].includes(decision)) return out({ error: "Valid approvalId and decision are required." }, 400);
      const { data: approval, error } = await db.from("command_approvals").select("id,details,status,target,action").eq("id", approvalId).eq("requested_by", user.id).maybeSingle();
      if (error || !approval || approval.status !== "pending") return out({ error: "Pending owner approval not found." }, 404);
      const { error: updateError } = await db.from("command_approvals").update({ status: decision, resolved_at: new Date().toISOString() }).eq("id", approvalId).eq("status", "pending");
      if (updateError) return out({ error: "Could not resolve approval", detail: updateError.message }, 503);
      const jobId = String(approval.details?.jobId ?? "");
      if (jobId) {
        const nextStatus = decision === "approved" ? "queued" : "cancelled";
        const { error: jobUpdateError } = await db.from("agent_jobs").update({ status: nextStatus }).eq("id", jobId).eq("owner_id", user.id).eq("status", "cancelled");
        if (jobUpdateError) return out({ error: "Approval saved but task state update failed", detail: jobUpdateError.message }, 503);
      }
      await audit(user.id, "approval." + decision, approvalId, { jobId, target: approval.target });
      return out({ ok: true, decision, jobId, message: decision === "approved" ? "Approved task released to the shared queue; deployment itself is not claimed." : "Task rejected and remains cancelled." });
    }
    if (action === "plan") {
      const projectId = String(body.projectId ?? "");
      const plan = String(body.plan ?? "").trim();
      if (!projectId || !plan || plan.length > 8000) return out({ error: "Project and plan (max 8000 characters) are required." }, 400);
      const { data: project, error } = await db.from("command_projects").select("id,name,metadata").eq("id", projectId).maybeSingle();
      if (error || !project) return out({ error: "Project not found." }, 404);
      const metadata = { ...(project.metadata ?? {}), anneExecutivePlan: { text: plan, updatedAt: new Date().toISOString(), updatedBy: user.id } };
      const { error: updateError } = await db.from("command_projects").update({ metadata, updated_at: new Date().toISOString() }).eq("id", projectId);
      if (updateError) return out({ error: "Could not update project plan", detail: updateError.message }, 503);
      await audit(user.id, "project.plan.updated", projectId, { project: project.name });
      return out({ ok: true, projectId, message: "Executive plan saved to the existing project record." });
    }
    if (action === "review") {
      const jobId = String(body.jobId ?? "");
      const review = String(body.review ?? "").trim();
      if (!jobId || !review || review.length > 4000) return out({ error: "Job and review text are required." }, 400);
      const { data: job, error } = await db.from("agent_jobs").select("id,status,output").eq("id", jobId).eq("owner_id", user.id).maybeSingle();
      if (error || !job) return out({ error: "Owner task not found." }, 404);
      await audit(user.id, "deliverable.reviewed", jobId, { review, jobStatus: job.status });
      return out({ ok: true, jobId, jobStatus: job.status, output: job.output, message: "Review recorded in the audit trail; original worker output preserved." });
    }
    return out({ error: "Unsupported executive action." }, 400);
  } catch (e) {
    return out({ error: "ANNE executive service error", detail: e instanceof Error ? e.message : String(e) }, 500);
  }
});