import { useMemo, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp,
  Cloud, Code2, Command, Database, FileText, Gauge, LayoutDashboard, Menu,
  MessageSquare, Plus, Search, Send, ShieldCheck, Sparkles, Terminal,
  Workflow, X,
} from "lucide-react";

type WorkspaceMode = "overview" | "deploy" | "investigate" | "learn";
type PlanStep = { title: string; detail: string };

const presets: { label: string; prompt: string; mode: WorkspaceMode }[] = [
  { label: "Understand my AWS account", prompt: "Help me understand what is running in my AWS account.", mode: "overview" },
  { label: "Deploy a React app", prompt: "I want to deploy my React application on AWS. Guide me through it.", mode: "deploy" },
  { label: "Investigate an error", prompt: "Help me investigate why my Lambda function is failing.", mode: "investigate" },
  { label: "Learn AWS basics", prompt: "I am new to AWS. Explain where I should start and what I need to learn.", mode: "learn" },
];

const plans: Record<WorkspaceMode, PlanStep[]> = {
  overview: [
    { title: "Confirm account and Region", detail: "Identify the AWS account and the Region you want to inspect." },
    { title: "Discover available services", detail: "Read supported resource inventories without changing anything." },
    { title: "Explain what is running", detail: "Group resources by service and explain their purpose." },
  ],
  deploy: [
    { title: "Inspect the application", detail: "Identify the framework, build command, and output directory." },
    { title: "Choose a hosting architecture", detail: "Compare static hosting with S3 and CloudFront against other options." },
    { title: "Review deployment requirements", detail: "Show permissions, configuration, and possible costs before deployment." },
    { title: "Deploy and verify", detail: "Run only after approval, then verify the deployed endpoint." },
  ],
  investigate: [
    { title: "Identify the Lambda function", detail: "Select the function and confirm its AWS Region." },
    { title: "Retrieve recent logs", detail: "Read a bounded time window from CloudWatch Logs." },
    { title: "Group errors and find patterns", detail: "Summarize recurring errors and relevant timestamps." },
    { title: "Suggest next steps", detail: "Explain likely causes and safe checks before proposing changes." },
  ],
  learn: [
    { title: "Understand the goal", detail: "Start with what you want to build, not a list of service names." },
    { title: "Learn the essential concepts", detail: "Cover accounts, Regions, IAM, compute, storage, and networking." },
    { title: "Choose a guided exercise", detail: "Use a small hands-on lab with a cleanup checklist." },
  ],
};

const modeCopy: Record<WorkspaceMode, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: "ACCOUNT EXPLORER", title: "Your AWS account, made understandable.", description: "Start with a clear inventory. Morph will explain what each resource does and what deserves attention." },
  deploy: { eyebrow: "DEPLOYMENT WORKSPACE", title: "Let's get your application onto AWS.", description: "A guided deployment path, from inspecting your project to verifying the live application." },
  investigate: { eyebrow: "INCIDENT WORKSPACE", title: "Find the signal in your Lambda errors.", description: "Bring logs, function context, and investigation steps into one focused workspace." },
  learn: { eyebrow: "LEARNING WORKSPACE", title: "Learn AWS through the thing you want to build.", description: "Morph turns a broad learning goal into a practical sequence with explanations and safe exercises." },
};

function inferMode(text: string): WorkspaceMode {
  const value = text.toLowerCase();
  if (/lambda|error|fail|log|incident|debug|troubleshoot/.test(value)) return "investigate";
  if (/deploy|host|publish|react app|website|application/.test(value)) return "deploy";
  if (/learn|beginner|start|teach|explain aws/.test(value)) return "learn";
  return "overview";
}

function App() {
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<WorkspaceMode>("overview");
  const [activePreset, setActivePreset] = useState(0);
  const [showPlan, setShowPlan] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const copy = modeCopy[mode];
  const plan = useMemo(() => plans[mode], [mode]);

  function transform(nextPrompt: string, nextMode?: WorkspaceMode) {
    const clean = nextPrompt.trim();
    if (!clean) return;
    setPrompt(clean);
    setMode(nextMode ?? inferMode(clean));
    setSubmitted(true);
    setShowPlan(true);
    setMobileNav(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Sparkles size={17} /></div><span>morph</span><span className="brand-beta">BETA</span><button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={17}/></button></div>
        <button className="new-task" onClick={() => { setPrompt(""); setSubmitted(false); setMode("overview"); }}><Plus size={16}/> New task <kbd>⌘ K</kbd></button>
        <div className="nav-label">WORKSPACE</div>
        <button className={`nav-item ${mode === "overview" ? "active" : ""}`} onClick={() => transform("Help me understand my AWS account.", "overview")}><LayoutDashboard size={16}/> Account overview</button>
        <button className={`nav-item ${mode === "deploy" ? "active" : ""}`} onClick={() => transform("I want to deploy my React application.", "deploy")}><Cloud size={16}/> Deploy an app</button>
        <button className={`nav-item ${mode === "investigate" ? "active" : ""}`} onClick={() => transform("Investigate my Lambda errors.", "investigate")}><Activity size={16}/> Investigations</button>
        <button className={`nav-item ${mode === "learn" ? "active" : ""}`} onClick={() => transform("I am new to AWS. Help me learn.", "learn")}><CircleHelp size={16}/> Learn AWS</button>
        <div className="sidebar-bottom"><div className="connection"><span className="status-dot"/> Demo environment <span className="mock-tag">MOCK</span></div><div className="profile"><div className="avatar">R</div><div><strong>Workspace</strong><span>Local prototype</span></div><ChevronDown size={15}/></div></div>
      </aside>

      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}

      <main className="main-area">
        <header className="topbar"><div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={18}/></button><span className="breadcrumb">Workspace</span><span className="crumb-slash">/</span><span className="breadcrumb-current">{copy.eyebrow.toLowerCase().replaceAll("_", " ")}</span></div><div className="topbar-right"><span className="environment"><span className="status-dot"/> Simulated AWS data</span><button className="icon-button" aria-label="Help"><CircleHelp size={17}/></button></div></header>

        <div className="content-grid">
          <section className="workspace">
            <div className="intro"><div className="eyebrow"><span className="eyebrow-line"/>{copy.eyebrow}</div><h1>{copy.title}</h1><p>{copy.description}</p></div>

            {!submitted && <div className="prompt-panel"><div className="prompt-heading"><div className="agent-icon"><Bot size={18}/></div><div><strong>What are you trying to do?</strong><span>Describe the outcome. You don't need to know AWS terminology.</span></div></div><form onSubmit={(event) => { event.preventDefault(); transform(prompt); }}><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="For example: I built a React website and want to put it online. I don't know which AWS services to use." rows={3}/><div className="prompt-footer"><span><Command size={13}/> Morph will ask if it needs more information</span><button className="primary-button" type="submit" disabled={!prompt.trim()}>Build my workspace <ArrowRight size={15}/></button></div></form><div className="suggestions-label">OR START WITH AN EXAMPLE</div><div className="suggestions">{presets.map((preset, index) => <button key={preset.label} className="suggestion" onClick={() => { setActivePreset(index); transform(preset.prompt, preset.mode); }}><span>{preset.label}</span><ArrowUpRight size={14}/></button>)}</div></div>}

            {submitted && <div className="task-banner"><div className="task-banner-icon"><Check size={16}/></div><div><span className="task-label">YOUR OBJECTIVE</span><strong>{prompt}</strong></div><button className="text-button" onClick={() => setSubmitted(false)}>Edit request</button></div>}

            <div className="section-heading"><div><span className="section-kicker">YOUR WORKSPACE</span><h2>{mode === "overview" ? "Account overview" : mode === "deploy" ? "Deployment path" : mode === "investigate" ? "Investigation desk" : "Learning path"}</h2></div><span className="simulated-pill">Preview · no AWS calls</span></div>

            {mode === "overview" && <div className="overview-grid"><div className="metric-card"><div className="metric-top"><span>Resources discovered</span><Database size={16}/></div><strong>—</strong><small>Connect an AWS account to inspect resources</small></div><div className="metric-card"><div className="metric-top"><span>Active Regions</span><Gauge size={16}/></div><strong>—</strong><small>Region inventory not connected</small></div><div className="metric-card"><div className="metric-top"><span>Security posture</span><ShieldCheck size={16}/></div><strong>Not checked</strong><small>No security checks have been run</small></div><div className="empty-state"><div className="empty-icon"><Cloud size={20}/></div><strong>Your account inventory will appear here</strong><p>This preview uses no live AWS data. The next integration phase will add scoped, read-only discovery.</p></div></div>}

            {mode === "deploy" && <div className="workflow-card"><div className="workflow-head"><div><span className="section-kicker">PROPOSED WORKFLOW</span><h3>React application deployment</h3></div><span className="read-only-tag">Plan only</span></div><div className="architecture-flow"><div className="architecture-node"><Code2 size={18}/><strong>Your React app</strong><small>Source project</small></div><ArrowRight className="flow-arrow"/><div className="architecture-node"><Database size={18}/><strong>Amazon S3</strong><small>Static asset storage</small></div><ArrowRight className="flow-arrow"/><div className="architecture-node"><Cloud size={18}/><strong>CloudFront</strong><small>Content delivery</small></div></div><div className="info-note"><CircleHelp size={15}/><span>This is one possible architecture for a static React build. We must inspect your app and requirements before choosing services.</span></div></div>}

            {mode === "investigate" && <div className="workflow-card"><div className="workflow-head"><div><span className="section-kicker">INVESTIGATION SOURCES</span><h3>Evidence to collect</h3></div><span className="read-only-tag">Read-only</span></div><div className="evidence-row"><div className="evidence-icon"><Terminal size={17}/></div><div><strong>Lambda function configuration</strong><span>Runtime, timeout, memory, last modified</span></div><span className="pending-tag">Not connected</span></div><div className="evidence-row"><div className="evidence-icon"><FileText size={17}/></div><div><strong>CloudWatch logs</strong><span>Recent error messages and timestamps</span></div><span className="pending-tag">Not connected</span></div><div className="evidence-row"><div className="evidence-icon"><Activity size={17}/></div><div><strong>Invocation metrics</strong><span>Errors, duration, throttles</span></div><span className="pending-tag">Not connected</span></div></div>}

            {mode === "learn" && <div className="learning-list"><div className="learning-item"><span className="learning-number">01</span><div><strong>Cloud foundations</strong><p>Accounts, Regions, Availability Zones, and the shared responsibility model.</p></div><span className="level-tag">Beginner</span></div><div className="learning-item"><span className="learning-number">02</span><div><strong>Identity and permissions</strong><p>IAM users, roles, policies, temporary credentials, and least privilege.</p></div><span className="level-tag">Essential</span></div><div className="learning-item"><span className="learning-number">03</span><div><strong>Build with core services</strong><p>Learn S3, Lambda, API Gateway, DynamoDB, and CloudWatch through a small project.</p></div><span className="level-tag">Hands-on</span></div><a className="resource-link" href="https://docs.aws.amazon.com/getting-started/" target="_blank" rel="noreferrer">Open AWS Getting Started documentation <ArrowUpRight size={14}/></a></div>}

            <div className="section-heading plan-heading"><div><span className="section-kicker">AGENT PLAN</span><h2>How we'll approach this</h2></div><button className="text-button" onClick={() => setShowPlan(!showPlan)}>{showPlan ? "Collapse" : "Expand"} <ChevronDown size={14} className={showPlan ? "rotate" : ""}/></button></div>
            {showPlan && <div className="plan-card">{plan.map((step, index) => <div className="plan-step" key={step.title}><div className="step-number">{String(index + 1).padStart(2, "0")}</div><div><strong>{step.title}</strong><p>{step.detail}</p></div><span className="step-status">Planned</span></div>)}</div>}
            <div className="disclaimer"><ShieldCheck size={14}/> Morph is currently a frontend prototype. No AWS resources are accessed or modified.</div>
          </section>

          <aside className="agent-panel"><div className="agent-panel-head"><div className="agent-heading"><div className="agent-icon"><Sparkles size={16}/></div><div><strong>Morph agent</strong><span><i className="status-dot"/> Ready to help</span></div></div><button className="icon-button" aria-label="Agent options"><Menu size={16}/></button></div><div className="agent-context"><span className="context-label">CURRENT CONTEXT</span><strong>{copy.eyebrow.replaceAll("_", " ")}</strong><p>{copy.description}</p></div><div className="agent-message"><div className="message-avatar"><Bot size={15}/></div><div><strong>Let's work through this together.</strong><p>Tell me the outcome you're aiming for. I'll translate it into AWS concepts, explain the options, and build a workspace around the task.</p></div></div><div className="agent-capabilities"><span className="context-label">WHAT I CAN HELP WITH</span><div><Check size={13}/> Explain AWS services in plain language</div><div><Check size={13}/> Build a step-by-step plan</div><div><Check size={13}/> Show risks before making changes</div><div><Check size={13}/> Adapt this workspace to your goal</div></div><div className="agent-footer"><div className="agent-input-wrap"><input value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") transform(prompt); }} placeholder="Ask Morph anything..."/><button onClick={() => transform(prompt)} disabled={!prompt.trim()} aria-label="Send message"><Send size={15}/></button></div><span>Prototype mode · Responses are scenario-based</span></div></aside>
        </div>
      </main>
    </div>
  );
}

export default App;