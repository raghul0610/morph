# Morph

**An intent-driven, adaptive workspace for understanding and operating AWS.**

Morph is a WebMorph hackathon project. Users describe an AWS goal in natural language; Morph clarifies requirements, proposes an explainable plan, adapts its workspace to the task, and helps execute supported operations with visible progress and verification.

## Current status

This repository starts with product, architecture, learning, and safety documentation. Phase 1 established the adaptive workspace. Phase 2 adds a validated planning API with an optional Amazon Bedrock backend and a deterministic local fallback.

## Documentation

- [Project phases and delivery milestones](docs/PROJECT_PHASES.md)
- [AWS beginner-to-advanced learning path](docs/AWS_LEARNING_PATH.md)
- [Initial architecture and execution lifecycle](docs/ARCHITECTURE.md)
- [Security, permissions, and cost controls](docs/SECURITY_AND_COST.md)
- [Phase 2 planner contract and verification](docs/PHASE_2_PLANNER.md)

## Core principles

- Explain AWS concepts in beginner-friendly language.
- Plan before acting; clarify missing requirements.
- Render adaptive interfaces from validated schemas and predefined components.
- Prefer AWS SDK/API operations; use Playwright as a supplementary browser capability.
- Use least-privilege, temporary credentials.
- Require explicit approval for consequential changes.
- Verify outcomes instead of assuming an operation succeeded.

## Proposed initial stack

- React + TypeScript frontend
- Amazon Bedrock Converse API for intent understanding and tool-use proposals
- AWS Lambda + API Gateway for backend orchestration
- DynamoDB or an existing application database for task state
- CloudWatch for logs and metrics
- An isolated Playwright worker for selected browser workflows

These are provisional choices. We will validate service availability, IAM requirements, cost, and the smallest viable architecture before provisioning.

## Start here

Read [Project Phases](docs/PROJECT_PHASES.md) first, then [AWS Learning Path](docs/AWS_LEARNING_PATH.md). Do not provision AWS resources until the security and cost requirements are understood.

## Scope

Morph is not an unrestricted autonomous administrator and does not replace the AWS Management Console or AWS documentation. The initial release focuses on a small set of supported workflows, clear explanations, safe inspection, and approval-gated changes.


## Phase 2 — structured planning

The API accepts a natural-language objective at `POST /api/plan`. It uses Amazon Bedrock Converse when `BEDROCK_MODEL_ID` is configured; otherwise it returns a clearly labelled deterministic fallback plan. Both paths pass through the same Zod schema before the frontend applies the response.

### Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

The frontend runs on Vite and proxies `/api` to the local Express API on port 8787. To enable Bedrock, set `AWS_REGION` and `BEDROCK_MODEL_ID` in `.env`, then authenticate through the AWS SDK credential chain (for example, an AWS profile or IAM Identity Center). Do not put access keys in `.env`.

This phase only plans and adapts the interface. It does not call service APIs, navigate the AWS Console, or create/modify/delete resources. A Bedrock model response is untrusted input and is validated before rendering.

## Phase 1 prototype

The `phase-1/adaptive-workspace` branch contains a Vite + React + TypeScript frontend prototype. It uses deterministic demo intent routing and simulated AWS scenarios to demonstrate adaptive layouts. It does **not** connect to AWS or make AWS API calls yet.

Run locally:

```bash
npm install
npm run dev
```

See [MVP scope and acceptance criteria](docs/MVP_SCOPE.md).
