import { useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp,
  Cloud, Code2, Command, Database, FileText, Gauge, LayoutDashboard, LoaderCircle,
  Menu, Plus, Send, ShieldCheck, Sparkles, Terminal, X,
} from "lucide-react";
import { createPlan, type PlanResponse, type WorkspaceMode } from "./lib/planner";

const presets = [
  "Help me understand what is running in my AWS account.",
  "I want to deploy my React application on AWS. Guide me through it.",
  "Help me investigate why my Lambda function is failing.",
  "I am new to AWS. Explain where I should start.",
];

const modeCopy: Record<WorkspaceMode, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: "ACCOUNT EXPLORER", title: "Your AWS account, made understandable.", description: "Start with a clear inventory. Morph will explain what each resource does and what deserves attention." },
  deploy: { eyebrow: "DEPLOYMENT WORKSPACE", title: "Let's get your application onto AWS.", description: "A guided deployment path, from inspecting your project to verifying the live application." },
  investigate: { eyebrow: "INVESTIGATION WORKSPACE", title: "Find the signal in your errors.", description: "Bring logs, resource context, and investigation steps into one focused workspace." },
  learn: { eyebrow: "LEARNING WORKSPACE", title: "Learn AWS through the thing you want to build.", description: "Morph turns a broad learning goal into a practical sequence with explanations and safe exercises." },
};

function App() {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<WorkspaceMode>("overview");
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [showPlan, setShowPlan] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [clarificationAnswer, setClarificationAnswer] = useState("");
  const copy = modeCopy[mode];

  const workspaceTitle = useMemo(() => ({
    overview: "Account overview", deploy: "Deployment path",
    investigate: "Investigation desk", learn: "Learning path"
  }[mode]), [mode]);

  async function transform(nextPrompt: string) {
    const clean = nextPrompt.trim();
    if (!clean || loading) return;
    setPrompt(clean);
    setClarificationAnswer("");
    setLoading(true);
    setError("");
    try {
      const result = await createPlan(clean);
      setPlan(result);
      setMode(result.mode);
      setShowPlan(true);
      setMobileNav(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create a plan.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setPrompt("");
    setClarificationAnswer("");
    setPlan(null);
    setError("");
    setMode("overview");
    setMobileNav(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Sparkles size={17} /></div><span>morph</span><span className="brand-beta">BETA</span><button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={17}/></button></div>
        <button className="new-task" onClick={reset}><Plus size={16}/> New task <kbd>⌘ K</kbd></button>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-item ${mode === "overview" ? "active" : ""}`} onClick={() => void transform("Help me understand what is running in my AWS account.")}><LayoutDashboard size={16}/> Account overview</button>
        <button className={`nav-item ${mode === "deploy" ? "active" : ""}`} onClick={() => void transform("I want to deploy my React application on AWS.")}><Cloud size={16}/> Deploy an app</button>
        <button className={`nav-item ${mode === "investigate" ? "active" : ""}`} onClick={() => void transform("Investigate why my Lambda function is failing.")}><Activity size={16}/> Investigations</button>
        <button className={`nav-item ${mode === "learn" ? "active" : ""}`} onClick={() => void transform("I am new to AWS. Help me learn where to start.")}><CircleHelp size={16}/> Learn AWS</button>
        <div className="sidebar-bottom"><div className="connection"><span className="status-dot"/> Planner status <span className="mock-tag">{plan?.source === "bedrock" ? "AI" : "LOCAL"}</span></div><div className="profile"><div className="avatar">M</div><div><strong>Morph workspace</strong><span>Planning preview</span></div><ChevronDown size={15}/></div></div>
      </aside>

      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}

      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={18}/></button><span className="breadcrumb">Workspace</span><span className="crumb-slash">/</span><span className="breadcrumb-current">{copy.eyebrow.toLowerCase().replaceAll("_", " ")}</span></div><div className="topbar-right"><span className="environment"><span className="status-dot"/> Planning only · no AWS changes</span><button className="icon-button" aria-label="Help"><CircleHelp size={17}/></button></div></header>

        <div className="content-grid">
          <section className="workspace">
            <div className="intro"><div className="eyebrow"><span className="eyebrow-line"/>{copy.eyebrow}</div><h1>{copy.title}</h1><p>{copy.description}</p></div>

            {!plan && <div className="prompt-panel"><div className="prompt-heading"><div className="agent-icon"><Bot size={18}/></div><div><strong>What are you trying to do?</strong><span>Describe the outcome. You don't need to know AWS terminology.</span></div></div><form onSubmit={(event) => { event.preventDefault(); void transform(prompt); }}><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="For example: I built a React website and want to put it online. I don't know which AWS services to use." rows={3}/><div className="prompt-footer"><span><Command size={13}/> Morph creates a plan and asks when details are missing</span><button className="primary-button" type="submit" disabled={!prompt.trim() || loading}>{loading ? <><LoaderCircle size={14} className="spin"/> Planning...</> : <>Build my workspace <ArrowRight size={15}/></>}</button></div></form><div className="suggestions-label">OR START WITH AN EXAMPLE</div><div className="suggestions">{presets.map((preset) => <button key={preset} className="suggestion" onClick={() => void transform(preset)} disabled={loading}><span>{preset}</span><ArrowUpRight size={14}/></button>)}</div></div>}

            {error && <div className="error-banner" role="alert"><CircleHelp size={16}/><span>{error}</span><button className="text-button" onClick={() => void transform(prompt)}>Retry</button></div>}

            {plan && <div className="task-banner"><div className="task-banner-icon"><Check size={16}/></div><div><span className="task-label">YOUR OBJECTIVE · {plan.source === "bedrock" ? "BEDROCK PLAN" : "LOCAL FALLBACK PLAN"}</span><strong>{prompt}</strong></div><button className="text-button" onClick={() => { setPlan(null); setError(""); }}>Edit request</button></div>}

            {plan?.needsClarification && plan.clarificationQuestion && <div className="clarification-card"><span className="section-kicker">ONE DETAIL NEEDED</span><strong>{plan.clarificationQuestion}</strong><p>No AWS operation has been started. Add the missing detail and Morph will revise the plan.</p><div className="clarification-input"><input value={clarificationAnswer} onChange={(event) => setClarificationAnswer(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && clarificationAnswer.trim()) void transform(`${prompt}\\n\\nAdditional detail: ${clarificationAnswer.trim()}`); }} placeholder="Add the missing detail..."/><button className="primary-button" onClick={() => void transform(`${prompt}\\n\\nAdditional detail: ${clarificationAnswer.trim()}`)} disabled={!clarificationAnswer.trim() || loading}>Refine plan <ArrowRight size={14}/></button></div></div>}

            <div className="section-heading"><div><span className="section-kicker">YOUR WORKSPACE</span><h2>{plan?.title ?? workspaceTitle}</h2></div><span className="simulated-pill">Plan preview · no AWS calls</span></div>

            {mode === "overview" && <div className="overview-grid"><div className="metric-card"><div className="metric-top"><span>Resources discovered</span><Database size={16}/></div><strong>—</strong><small>Connect an AWS account to inspect resources</small></div><div className="metric-card"><div className="metric-top"><span>Active Regions</span><Gauge size={16}/></div><strong>—</strong><small>Region inventory not connected</small></div><div className="metric-card"><div className="metric-top"><span>Security posture</span><ShieldCheck size={16}/></div><strong>Not checked</strong><small>No security checks have been run</small></div><div className="empty-state"><div className="empty-icon"><Cloud size={20}/></div><strong>Your account inventory will appear here</strong><p>This workspace is a plan preview. It has not accessed live AWS resources.</p></div></div>}

            {mode === "deploy" && <div className="workflow-card"><div className="workflow-head"><div><span className="section-kicker">POSSIBLE ARCHITECTURE</span><h3>React application hosting</h3></div><span className="read-only-tag">Not provisioned</span></div><div className="architecture-flow"><div className="architecture-node"><Code2 size={18}/><strong>Your React app</strong><small>Source project</small></div><ArrowRight className="flow-arrow"/><div className="architecture-node"><Database size={18}/><strong>Amazon S3</strong><small>Static asset storage</small></div><ArrowRight className="flow-arrow"/><div className="architecture-node"><Cloud size={18}/><strong>CloudFront</strong><small>Content delivery</small></div></div><div className="info-note"><CircleHelp size={15}/><span>Only one possible option for a static build. The app's runtime, routing, and backend needs must be checked before choosing services.</span></div></div>}

            {mode === "investigate" && <div className="workflow-card"><div className="workflow-head"><div><span className="section-kicker">EVIDENCE TO COLLECT</span><h3>Read-only investigation sources</h3></div><span className="read-only-tag">Not connected</span></div><div className="evidence-row"><div className="evidence-icon"><Terminal size={17}/></div><div><strong>Lambda configuration</strong><span>Runtime, timeout, memory, last modified</span></div><span className="pending-tag">Pending</span></div><div className="evidence-row"><div className="evidence-icon"><FileText size={17}/></div><div><strong>CloudWatch logs</strong><span>Bounded time window and error messages</span></div><span className="pending-tag">Pending</span></div><div className="evidence-row"><div className="evidence-icon"><Activity size={17}/></div><div><strong>Invocation metrics</strong><span>Errors, duration, throttles</span></div><span className="pending-tag">Pending</span></div></div>}

            {mode === "learn" && <div className="learning-list"><div className="learning-item"><span className="learning-number">01</span><div><strong>Cloud foundations</strong><p>Accounts, Regions, Availability Zones, and the shared responsibility model.</p></div><span className="level-tag">Beginner</span></div><div className="learning-item"><span className="learning-number">02</span><div><strong>Identity and permissions</strong><p>IAM roles, policies, temporary credentials, and least privilege.</p></div><span className="level-tag">Essential</span></div><div className="learning-item"><span className="learning-number">03</span><div><strong>Build with core services</strong><p>Study only the compute, storage, networking, and monitoring services your goal needs.</p></div><span className="level-tag">Hands-on</span></div><a className="resource-link" href="https://docs.aws.amazon.com/getting-started/" target="_blank" rel="noreferrer">Open AWS Getting Started documentation <ArrowUpRight size={14}/></a></div>}

            <div className="section-heading plan-heading"><div><span className="section-kicker">AGENT PLAN</span><h2>How we'll approach this</h2></div><button className="text-button" onClick={() => setShowPlan(!showPlan)}>{showPlan ? "Collapse" : "Expand"} <ChevronDown size={14} className={showPlan ? "rotate" : ""}/></button></div>
            {showPlan && <div className="plan-card">{(plan?.steps ?? []).map((step, index) => <div className="plan-step" key={step.title}><div className="step-number">{String(index + 1).padStart(2, "0")}</div><div><strong>{step.title}</strong><p>{step.detail}</p><p className="step-rationale">Why: {step.rationale}</p></div><span className="step-status">Planned</span></div>)}</div>}
            <div className="disclaimer"><ShieldCheck size={14}/> Planning only. Morph has not accessed or modified your AWS account.</div>
          </section>

          <aside className="agent-panel"><div className="agent-panel-head"><div className="agent-heading"><div className="agent-icon"><Sparkles size={16}/></div><div><strong>Morph agent</strong><span><i className="status-dot"/> {loading ? "Thinking..." : "Planner ready"}</span></div></div><button className="icon-button" aria-label="Agent options"><Menu size={16}/></button></div><div className="agent-context"><span className="context-label">CURRENT CONTEXT</span><strong>{plan?.title ?? copy.eyebrow.replaceAll("_", " ")}</strong><p>{plan?.description ?? copy.description}</p></div><div className="agent-message"><div className="message-avatar"><Bot size={15}/></div><div><strong>{plan ? "Here's the plan I prepared." : "Let's work through this together."}</strong><p>{plan ? "Review the steps and their rationale. This is a proposal, not an execution. You remain in control of every AWS action." : "Tell me the outcome you're aiming for. I'll interpret your goal, explain the options, and adapt the workspace around the task."}</p></div></div><div className="agent-capabilities"><span className="context-label">PLANNING BOUNDARIES</span><div><Check size={13}/> Interpret goals into supported workflows</div><div><Check size={13}/> Explain why each step is needed</div><div><Check size={13}/> Validate model output before rendering</div><div><Check size={13}/> No AWS changes in this phase</div></div><div className="agent-footer"><div className="agent-input-wrap"><input value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void transform(prompt); }} placeholder="Describe your AWS goal..."/><button onClick={() => void transform(prompt)} disabled={!prompt.trim() || loading} aria-label="Send message">{loading ? <LoaderCircle size={15} className="spin"/> : <Send size={15}/>}</button></div><span>{plan?.source === "bedrock" ? "Amazon Bedrock planner" : "Local fallback · configure Bedrock to enable AI planning"}</span></div></aside>
        </div>
      </main>
    </div>
  );
}

export default App;
