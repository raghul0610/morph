# Phase 0 — MVP Scope and Acceptance Criteria

## Product statement

Morph helps an AWS beginner or developer move from an outcome ("host my React app", "understand my account", "investigate a Lambda error") to an understandable, task-specific workspace and a safe sequence of next steps.

## Primary user

A developer who has an AWS account but does not yet know which AWS services, console pages, or configuration steps are relevant to their goal.

## Primary demo journey

**"I built a React application. I want to host it on AWS, but I don't know where to start."**

Expected experience:
1. User enters the goal in plain language.
2. Morph identifies this as a deployment intent.
3. Morph changes the workspace to a deployment-focused layout.
4. Morph shows a proposed architecture and a step-by-step plan.
5. Morph explains why each service may be needed and what must be checked first.
6. Morph makes it clear that no AWS operation has occurred yet.
7. Later phases can connect account inspection, then approval-gated execution.

Secondary demo journeys:
- "Help me understand what is running in my AWS account."
- "Investigate why my Lambda function is failing."
- "I'm new to AWS. What should I learn first?"

## In scope for the first prototype

- Responsive React + TypeScript single-page application.
- Natural-language goal input.
- Deterministic intent routing for mock/demo scenarios.
- Dynamic information hierarchy based on intent.
- Predefined UI component registry and validated workspace modes.
- Visible task plan and status.
- Clear simulated-data and no-live-AWS indicators.
- Beginner-friendly explanations and links to official AWS documentation.

## Out of scope for the first prototype

- Live AWS account connection.
- Real AWS resource creation, modification, or deletion.
- Real Bedrock model calls.
- Autonomous browser interaction with the AWS Console.
- Arbitrary model-generated React/HTML/JavaScript.
- Production authentication, billing, or multi-account support.

## Why start with a deterministic prototype?

It isolates the core WebMorph requirement: the interface changes meaningfully based on user intent. It also lets us test the interaction and component model before introducing model latency, AWS credentials, permissions, cost, and browser automation.

The deterministic intent router is temporary. In Phase 2, it will be replaced or supplemented by a Bedrock-backed planner that returns a strict, validated schema. The UI renderer and safety boundaries should remain stable.

## Acceptance criteria

- Each of the four example intents produces a distinct workspace.
- A custom prompt routes to the closest supported mode, with a safe account-overview fallback.
- User can edit the objective and collapse/expand the plan.
- Layout is usable on desktop and mobile widths.
- UI labels simulated data honestly; no mock resource is presented as real.
- No AWS credentials, secrets, or API calls exist in the frontend.
- TypeScript strict mode is enabled.

## Phase 1 test checklist

- Empty input cannot submit.
- Each preset changes the correct workspace.
- A Lambda/error prompt selects investigation mode.
- A deploy/React prompt selects deployment mode.
- A beginner/learn prompt selects learning mode.
- Unknown prompts use the account overview fallback.
- Plan collapse and expand work.
- Mobile navigation opens and closes.
- No real AWS action can be triggered.
