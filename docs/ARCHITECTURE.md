# Morph — Initial Architecture

## Goal

Morph converts a user's natural-language AWS goal into an explainable plan and a task-specific workspace. It can inspect supported AWS resources and, later, perform narrowly scoped actions after explicit approval.

## High-level components

```text
Browser (React + TypeScript)
  |-- Conversation and clarification UI
  |-- Plan and activity timeline
  |-- Adaptive workspace renderer
  |-- Approval / pause / stop controls
  |
Application API
  |-- Authentication and session context
  |-- Intent and plan orchestration
  |-- JSON schema validation
  |-- Action registry and policy checks
  |-- Audit and operation status
  |
Amazon Bedrock Converse API
  |-- Intent interpretation
  |-- Structured plan proposal
  |-- Tool selection proposal
  |
Execution layer
  |-- Allowlisted AWS SDK tools
  |-- Approval gate for mutations
  |-- Optional isolated Playwright worker
  |
AWS account
  |-- IAM role / temporary credentials
  |-- Supported AWS service APIs
  |-- CloudTrail / CloudWatch where applicable
```

## Core request lifecycle

1. Receive user intent and authenticated application context.
2. Determine whether required details are missing; ask a focused clarification if needed.
3. Ask the model for a structured plan and layout specification.
4. Validate output against versioned schemas and policy constraints.
5. Render the workspace from a fixed component registry.
6. For each proposed tool call, check tool allowlist, schema, identity, Region, and risk classification.
7. Execute read-only tools within granted permissions. For mutations, show exact parameters and wait for explicit approval.
8. Execute through AWS SDK/API or the isolated browser worker.
9. Verify the outcome against AWS state and return evidence, warnings, and next steps.

## Important boundaries

- The model is an untrusted planner, not an authorization authority.
- The backend is the policy enforcement point.
- Frontend visibility is not a security control.
- Never execute model-generated code or arbitrary shell commands.
- Never expose AWS credentials, session tokens, browser cookies, or raw secrets to the model.
- Do not store long-lived AWS access keys in the application.
- Use AWS APIs/SDKs for resource operations. Playwright is supplementary for visible navigation or workflows that genuinely require a browser.
- Browser automation must run in an isolated environment and be interruptible.
- Do not automate AWS sign-in, MFA, or credential entry. The user authenticates directly.
- Every operation should include a request ID, actor, target account/Region, tool name, parameters (redacted as needed), approval reference, result, and verification status.

## Adaptive interface contract

The model may propose a layout, but the application owns the component catalogue. Example:

```json
{
  "schemaVersion": "1",
  "intent": "inspect_account_resources",
  "layout": {
    "mode": "account_overview",
    "components": [
      { "type": "account_context", "priority": 1 },
      { "type": "resource_inventory", "priority": 2 },
      { "type": "service_explainer", "priority": 3 }
    ]
  }
}
```

The frontend validates the schema and maps component types to prebuilt React components. Unknown component types, unsupported properties, or malformed output are rejected. A safe default layout is used on failure.

## AWS service choices — provisional

| Capability | Initial candidate | Reason |
|---|---|---|
| Model inference | Amazon Bedrock Converse | Consistent conversational interface and tool-use support |
| Backend execution | AWS Lambda | Small event-driven API handlers |
| HTTP API | Amazon API Gateway | Managed HTTP endpoint and routing |
| State persistence | DynamoDB or existing application database | Store task state and operation metadata |
| Logs and metrics | CloudWatch | Backend observability |
| Identity | Cognito or an established OIDC provider | Application user authentication |
| Browser automation | Isolated Playwright worker | UI navigation only where required |

These are candidates, not a mandate to provision every service. Choose the simplest architecture that supports the selected MVP. Keep the browser worker separate from the API and from AWS credentials.

## Open architecture decisions

- Frontend hosting and authentication provider.
- Whether Morph stores workspace history in DynamoDB or an existing database.
- How users authorize Morph to access their AWS account (role assumption/federation).
- Which AWS Regions and services are supported in the first release.
- Whether Playwright runs in a container service or an external isolated worker.
- Model selection based on actual Bedrock access, Region, latency, and price.

Do not provision resources until these decisions and the cost implications are reviewed.
