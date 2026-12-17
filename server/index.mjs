import express from "express";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { z } from "zod";

const app = express();
app.use(express.json({ limit: "12kb" }));

const modes = ["overview", "deploy", "investigate", "learn"];
const planSchema = z.object({
  mode: z.enum(modes),
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(280),
  confidence: z.number().min(0).max(1),
  needsClarification: z.boolean(),
  clarificationQuestion: z.string().max(240).nullable(),
  steps: z.array(z.object({
    title: z.string().min(3).max(80),
    detail: z.string().min(8).max(240),
    rationale: z.string().min(8).max(240)
  })).min(2).max(6)
});

const systemPrompt = `You are Morph, a careful AWS guide for beginners. Convert the user's goal into a useful workspace plan.
Return ONLY one JSON object matching this shape:
{"mode":"overview|deploy|investigate|learn","title":"...","description":"...","confidence":0.0,"needsClarification":false,"clarificationQuestion":null,"steps":[{"title":"...","detail":"...","rationale":"..."}]}
Rules:
- Choose exactly one mode. deploy = hosting/deploying an application; investigate = diagnosing errors/incidents; learn = asking to learn AWS; overview = account/resource understanding or unclear AWS goals.
- Ask one focused clarification only when a missing detail blocks a safe, useful plan. Otherwise set needsClarification false and clarificationQuestion null.
- Plans must be beginner-friendly, explain why each step matters, and contain 2–5 steps.
- Do not claim to have accessed an AWS account, inspected resources, navigated a browser, or performed an action.
- Never propose creating/modifying/deleting resources as already approved. State that review and explicit approval come first.
- Never invent account data, resource names, costs, or deployment outcomes.
- Do not return HTML, code, tool calls, or additional keys.`;

function fallbackPlan(objective) {
  const value = objective.toLowerCase();
  let mode = "overview";
  if (/lambda|error|fail|log|incident|debug|troubleshoot/.test(value)) mode = "investigate";
  else if (/deploy|host|publish|react app|website|application/.test(value)) mode = "deploy";
  else if (/learn|beginner|start|teach|explain aws/.test(value)) mode = "learn";

  const content = {
    overview: {
      title: "Understand your AWS environment",
      description: "Start with account context and a read-only inventory. Nothing has been accessed yet.",
      steps: [
        ["Confirm account and Region", "Identify the account and Region you intend to inspect.", "AWS resources are scoped to accounts and often to individual Regions."],
        ["Review supported resource types", "Choose which services to inspect using read-only permissions.", "A narrow inventory is easier to understand and limits unnecessary access."],
        ["Explain the findings", "Group discovered resources and explain their purpose and relationships.", "The goal is to understand what exists before considering changes."]
      ]
    },
    deploy: {
      title: "Plan your application deployment",
      description: "First understand the app and hosting requirements; then compare a suitable AWS architecture.",
      steps: [
        ["Inspect the application", "Confirm its framework, build command, output directory, and whether it needs a server.", "A static frontend and a server-rendered app need different hosting designs."],
        ["Choose a hosting approach", "Compare suitable AWS options such as S3 with CloudFront for static assets.", "The right choice depends on runtime needs, routing, traffic, and operational constraints."],
        ["Review access and cost", "List required permissions, expected resources, and cost considerations before deployment.", "This prevents surprise access requirements and charges."],
        ["Approve, deploy, and verify", "Review the exact changes; deployment must wait for your explicit approval.", "A successful command is not proof that the application is reachable."]
      ]
    },
    investigate: {
      title: "Investigate the reported failure",
      description: "Collect bounded, read-only evidence before changing configuration or code.",
      steps: [
        ["Identify the affected resource", "Confirm the function or service name, account, and Region.", "Logs and metrics must be correlated with the correct resource."],
        ["Collect recent evidence", "Review a limited time window of logs, metrics, and relevant configuration.", "Recent evidence helps narrow the failure without changing the system."],
        ["Correlate the failure", "Group recurring errors and compare timestamps with invocation metrics.", "Patterns help distinguish application errors from capacity or configuration issues."],
        ["Review safe next steps", "Present likely causes and proposed changes for your review.", "No configuration change should happen without explicit approval."]
      ]
    },
    learn: {
      title: "Build your AWS foundations",
      description: "Learn the concepts that support your goal, then apply them in a small, low-risk exercise.",
      steps: [
        ["Understand cloud foundations", "Learn accounts, Regions, Availability Zones, and shared responsibility.", "These concepts explain where resources live and who secures what."],
        ["Understand identity and access", "Learn IAM roles, policies, and least-privilege permissions.", "Permissions determine what a person or application can do."],
        ["Connect services to a real goal", "Study only the compute, storage, networking, and monitoring services your project needs.", "Learning through a concrete goal avoids memorizing unrelated service names."],
        ["Practice safely", "Choose a guided lab with a clear budget and cleanup checklist.", "A cleanup plan prevents abandoned resources and unexpected charges."]
      ]
    }
  }[mode];

  return planSchema.parse({
    mode, ...content, confidence: 0.55,
    needsClarification: false, clarificationQuestion: null,
    steps: content.steps.map(([title, detail, rationale]) => ({ title, detail, rationale }))
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", planner: process.env.BEDROCK_MODEL_ID ? "bedrock-configured" : "fallback" });
});

app.post("/api/plan", async (req, res) => {
  const objective = typeof req.body?.objective === "string" ? req.body.objective.trim() : "";
  if (!objective || objective.length > 1000) {
    return res.status(400).json({ error: "Enter an objective between 1 and 1000 characters." });
  }

  const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "us-east-1";
  const modelId = process.env.BEDROCK_MODEL_ID;
  if (!modelId) {
    return res.json({ ...fallbackPlan(objective), source: "fallback" });
  }

  try {
    const client = new BedrockRuntimeClient({ region });
    const response = await client.send(new ConverseCommand({
      modelId,
      system: [{ text: systemPrompt }],
      messages: [{ role: "user", content: [{ text: objective }] }],
      inferenceConfig: { maxTokens: 1200, temperature: 0.2, topP: 0.8 }
    }));
    const output = response.output?.message?.content?.find((part) => part.text)?.text ?? "";
    const jsonText = output.trim().replace(/^\\x60{3}(?:json)?\\s*/i, "").replace(/\\s*\\x60{3}$/, "");
    const parsed = JSON.parse(jsonText);
    const plan = planSchema.parse(parsed);
    return res.json({ ...plan, source: "bedrock" });
  } catch (error) {
    console.error("Planner request failed:", error instanceof Error ? error.message : "Unknown error");
    return res.status(502).json({
      error: "The AI planner could not produce a valid plan. Check the Bedrock model, Region, and IAM permissions, then retry.",
      code: "PLANNER_UNAVAILABLE"
    });
  }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => console.log(`Morph API listening on http://localhost:${port}`));
