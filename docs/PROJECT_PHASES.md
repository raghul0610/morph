# Morph — Project Phases

## Product direction

Morph is an intent-driven, adaptive workspace for people learning and operating AWS. A user describes an outcome in natural language. Morph clarifies missing information, proposes a plan, reshapes its workspace around that task, and helps the user carry out supported AWS operations with visible progress and verification.

Morph is not an AWS replacement, an unrestricted autonomous administrator, or merely a chatbot. AWS remains the source of truth. The user remains in control of consequential changes.

## Product principles

- **Intent before navigation:** understand the desired outcome before choosing services or screens.
- **Explain as it goes:** show what a service does, why it is relevant, prerequisites, risks, and likely costs.
- **Plan before execution:** present a structured plan and identify read-only versus mutating steps.
- **Least privilege:** use scoped, temporary credentials/roles; never request root credentials or store long-lived access keys.
- **Explicit authorization:** read-only inspection can run within granted scope; destructive, billable, security-sensitive, or externally visible changes require explicit confirmation.
- **Verify outcomes:** check AWS responses and resulting resource state; do not report success based only on an attempted API call.
- **Adaptive UI:** render approved, predefined components from a validated layout schema. Never execute model-generated frontend code.

## Phase 0 — Discovery and safety foundation

**Goal:** establish a narrow, testable user journey before implementation.

Tasks:
- Define primary users: AWS beginners and developers who need help completing a specific AWS task.
- Select the first supported journey (recommended: inspect an account, understand resources, then plan a simple deployment).
- Define supported AWS actions, read-only scopes, approval boundaries, and out-of-scope actions.
- Document threat model, data handling, credential strategy, and cost controls.
- Confirm AWS account access model and target AWS Region.

Exit criteria:
- One end-to-end demo scenario is written.
- Every tool/action has an owner, input schema, permission scope, and risk classification.
- No root credentials or permanent access keys are required by the application.

## Phase 1 — Adaptive workspace prototype

**Goal:** prove the WebMorph challenge without depending on AWS execution.

Tasks:
- Build the React + TypeScript workspace: conversation, plan, activity timeline, and dynamic center canvas.
- Define a finite component registry (for example: service explainer, resource table, architecture view, log viewer, checklist, cost warning).
- Define and validate a JSON layout schema: intent, task stage, components, ordering, density, and navigation.
- Add deterministic sample scenarios and mock AWS data.
- Support user feedback to rearrange or dismiss components.

Exit criteria:
- At least three different intents produce meaningfully different information hierarchies.
- Invalid model output is rejected and a safe default layout is rendered.
- The UI remains usable on narrow screens and with keyboard navigation.

## Phase 2 — Intent understanding and planning

**Goal:** convert natural-language requests into safe, explainable plans.

Tasks:
- Integrate Amazon Bedrock through the Converse API (subject to model availability and account access).
- Ask clarifying questions when required inputs are missing.
- Produce structured plans using a strict schema.
- Separate intent classification, planning, layout selection, and tool selection.
- Add bounded retries, timeouts, input limits, and structured error handling.

Exit criteria:
- Representative prompts produce schema-valid plans.
- Ambiguous requests trigger clarification rather than guessed resource changes.
- The model cannot directly invoke arbitrary AWS APIs.

## Phase 3 — AWS read-only integration

**Goal:** inspect an explicitly authorized AWS account safely.

Tasks:
- Implement a small allowlisted set of read-only AWS SDK operations.
- Use temporary credentials through an appropriate IAM role/federated flow; do not collect root credentials or persist long-lived access keys.
- Start with account/Region context and selected inventory operations.
- Normalize API responses into application-owned data models.
- Display source, Region, last-checked time, partial failures, and permission errors.

Exit criteria:
- The user can inspect supported resources without changing them.
- AccessDenied, throttling, empty results, and unsupported Regions are handled clearly.
- Tests prove that read-only tools cannot call mutation APIs.

## Phase 4 — Approval-gated AWS actions

**Goal:** support a small number of useful, reversible changes.

Tasks:
- Add an action registry with JSON schemas and risk classifications.
- Show exact resource, Region, intended change, estimated cost implications where available, and rollback/cleanup path.
- Require explicit, per-action confirmation for every mutation.
- Re-check preconditions immediately before execution.
- Record operation status and verify the resulting AWS state.

Exit criteria:
- No mutating tool runs without a valid approval tied to the exact action parameters.
- Duplicate submissions are idempotent or safely detected.
- Failed and partially completed operations are surfaced accurately.

## Phase 5 — Browser navigation and Playwright

**Goal:** provide visible browser assistance where it adds value.

Tasks:
- Add a separate, isolated Playwright worker for a small set of supported browser workflows.
- Let the user sign in to AWS manually; do not collect passwords, MFA codes, session cookies, or export browser profiles.
- Keep browser actions visible and interruptible.
- Prefer AWS APIs/SDKs for resource operations; use browser automation for guided navigation and UI-only workflows.
- Validate page identity and state before acting; handle timeouts and unexpected pages safely.

Exit criteria:
- The user can observe, pause, and stop browser activity.
- Browser automation cannot bypass approval requirements.
- API-based and browser-based operations are clearly distinguished in the activity log.

## Phase 6 — Hardening, deployment, and demo

**Goal:** make the prototype reliable, understandable, and demonstrable.

Tasks:
- Add unit, integration, schema-validation, permission-boundary, and end-to-end tests.
- Add structured logs, request IDs, redaction, rate limits, and operational alerts.
- Add budget alerts and a documented teardown procedure for all demo resources.
- Deploy the frontend and backend using the selected AWS hosting path.
- Record a concise demo showing intent, adaptive layout, explanation, safe inspection, approval, execution, and verification.

Exit criteria:
- A fresh setup can be reproduced from documentation.
- The demo does not expose secrets or personal account data.
- Cost, limitations, supported actions, and cleanup are documented.

## Suggested hackathon cut

Prioritize Phases 1 and 2, then a narrowly scoped read-only slice of Phase 3. Demonstrate the approval flow with a mocked mutation if the real AWS permissions, model access, or time are not sufficient. Do not weaken security to make the demo look more autonomous.

## Decision log

| Decision | Current direction | Revisit when |
|---|---|---|
| Initial domain | AWS Management and learning workflows | After user testing |
| UI generation | Validated JSON + predefined React components | Never execute generated code |
| AWS interaction | SDK/API first; Playwright supplementary | When a workflow is genuinely UI-only |
| Permissions | Least privilege and temporary credentials | Before connecting a real account |
| Autonomy | Read-only within granted scope; explicit approval for changes | Per action risk review |
| Model | Amazon Bedrock Converse API, subject to access and model availability | After checking account/Region |
