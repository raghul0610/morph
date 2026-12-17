# Phase 2 — Structured intent and planning

## Objective

Replace the frontend's keyword-only routing with a server-side planning boundary. The frontend submits an objective and receives a validated plan that determines the workspace mode and the visible task steps.

## Request lifecycle

1. The browser submits `POST /api/plan` with an objective.
2. The API rejects empty objectives and inputs longer than 1,000 characters.
3. If `BEDROCK_MODEL_ID` is configured, the API calls Amazon Bedrock Converse using the AWS SDK credential chain.
4. The model is instructed to return a constrained JSON object. The API parses it and validates every field with Zod.
5. If no model is configured, a deterministic local planner returns the same response shape.
6. The browser validates the response shape again before applying the workspace mode and plan.

## Plan contract

- `mode`: one of `overview`, `deploy`, `investigate`, or `learn`.
- `title` and `description`: concise workspace copy.
- `confidence`: planner confidence indicator, not an authorization signal.
- `needsClarification` and `clarificationQuestion`: one focused question when required details block planning.
- `steps`: 2–6 steps, each with a title, detail, and rationale.
- `source`: `bedrock` or `fallback`, added by the API rather than trusted from the model.

Unknown keys are stripped by the schema and invalid responses are rejected. The model cannot choose React components, provide executable code, or invoke AWS tools.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Without a Bedrock model ID, the local planner is used. To use Bedrock, configure `AWS_REGION` and `BEDROCK_MODEL_ID`, and authenticate using an AWS profile, IAM Identity Center, or an attached role. The principal needs only the required Bedrock model invocation permission. Do not use root credentials or place access keys in source control.

## Explicit exclusions

This phase does not:
- inspect AWS accounts or enumerate resources;
- create, update, or delete AWS resources;
- automate the AWS Console with Playwright;
- persist user sessions or conversation history;
- treat model confidence or model output as permission to execute an action.

## Verification checklist

- [ ] Empty and oversized objectives return HTTP 400.
- [ ] No Bedrock model configured returns a fallback plan.
- [ ] Valid Bedrock JSON returns a schema-valid plan.
- [ ] Malformed JSON or schema-invalid output returns HTTP 502.
- [ ] Unknown modes and excessive step counts are rejected.
- [ ] Frontend only applies a response that passes client-side validation.
- [ ] No AWS service operation is called by the planner.
