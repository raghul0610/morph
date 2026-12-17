export type WorkspaceMode = "overview" | "deploy" | "investigate" | "learn";

export type PlannedStep = {
  title: string;
  detail: string;
  rationale: string;
};

export type PlanResponse = {
  mode: WorkspaceMode;
  title: string;
  description: string;
  confidence: number;
  needsClarification: boolean;
  clarificationQuestion: string | null;
  steps: PlannedStep[];
  source: "bedrock" | "fallback";
};

export async function createPlan(objective: string, signal?: AbortSignal): Promise<PlanResponse> {
  const response = await fetch("/api/plan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ objective }),
    signal
  });

  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "Morph could not create a plan. Please try again.";
    throw new Error(message);
  }

  if (!isPlanResponse(payload)) {
    throw new Error("The planner returned an invalid response. No plan was applied.");
  }
  return payload;
}

function isPlanResponse(value: unknown): value is PlanResponse {
  if (!value || typeof value !== "object") return false;
  const plan = value as Record<string, unknown>;
  const validModes: WorkspaceMode[] = ["overview", "deploy", "investigate", "learn"];
  return validModes.includes(plan.mode as WorkspaceMode) &&
    typeof plan.title === "string" &&
    typeof plan.description === "string" &&
    typeof plan.confidence === "number" &&
    typeof plan.needsClarification === "boolean" &&
    (plan.clarificationQuestion === null || typeof plan.clarificationQuestion === "string") &&
    (plan.source === "bedrock" || plan.source === "fallback") &&
    Array.isArray(plan.steps) &&
    plan.steps.length >= 2 &&
    plan.steps.length <= 6 &&
    plan.steps.every((step) => step && typeof step.title === "string" &&
      typeof step.detail === "string" && typeof step.rationale === "string");
}
