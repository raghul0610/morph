# AWS Learning Path for Morph Contributors

This guide is designed for a developer who is new to AWS. Learn only the concepts needed for the current phase; do not try to memorize the entire AWS catalogue.

## Level 0 — Cloud and AWS fundamentals

Learn:
- What cloud computing is; shared responsibility; pay-as-you-go pricing.
- Regions, Availability Zones, and edge locations.
- What an AWS account is and how the AWS Management Console, CLI, SDKs, and APIs differ.
- The difference between a resource, a service, a Region, and an IAM identity.

Start here:
- [AWS Getting Started](https://docs.aws.amazon.com/getting-started/)
- [AWS Cloud Essentials](https://aws.amazon.com/getting-started/cloud-essentials/)
- [AWS Cloud Essentials Learning Plan](https://aws.amazon.com/training/learn-about/cloud-practitioner/)
- [AWS Educate](https://aws.amazon.com/education/awseducate/)

Practice:
- Navigate the console without creating resources.
- Identify the selected account and Region.
- Find the billing dashboard and understand how to set a budget alert.

## Level 1 — Account security and access (learn before making changes)

Learn:
- IAM users, roles, policies, trust policies, and temporary credentials.
- Authentication versus authorization.
- Least privilege and permission boundaries.
- Why root credentials should not be used for routine development.
- MFA, credential rotation, and secret handling.

Start here:
- [IAM User Guide](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html)
- [IAM security best practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [IAM resources and learning links](https://docs.aws.amazon.com/IAM/latest/UserGuide/resources.html)
- [AWS security documentation](https://docs.aws.amazon.com/security/)

Practice:
- Read an IAM policy and explain each Action, Resource, and Effect.
- Use a dedicated least-privilege identity for development.
- Never paste access keys, secret keys, passwords, MFA codes, or session tokens into Morph.

## Level 2 — Core building blocks

Learn these concepts in this order:

1. **Amazon S3:** object storage, buckets, objects, bucket policies, public access blocks.
   - [S3 User Guide](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html)
2. **Amazon EC2:** virtual machines, AMIs, instance types, key pairs, security groups, EBS.
   - [EC2 User Guide](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html)
3. **Amazon VPC:** networks, subnets, route tables, internet gateways, security groups, network ACLs.
   - [VPC User Guide](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html)
4. **AWS Lambda:** event-driven functions, handlers, execution roles, triggers, timeouts, concurrency.
   - [Lambda Developer Guide](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
5. **Amazon API Gateway:** routes, integrations, stages, authorization, throttling.
   - [API Gateway Developer Guide](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html)
6. **Amazon DynamoDB:** tables, items, partition keys, sort keys, queries, indexes, capacity.
   - [DynamoDB Developer Guide](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html)
7. **Amazon CloudWatch:** logs, metrics, alarms, dashboards.
   - [CloudWatch User Guide](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)

Hands-on sequence:
- [AWS Builder Labs learning plan](https://aws.amazon.com/blogs/training-and-certification/begin-your-aws-journey-with-new-free-aws-builder-labs-learning-plan-on-aws-skill-builder/)
- [Lambda + API Gateway tutorial](https://docs.aws.amazon.com/lambda/latest/dg/services-apigateway-tutorial.html)
- [API Gateway + Lambda + DynamoDB HTTP API tutorial](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-dynamo-db.html)

## Level 3 — Developer workflow

Learn:
- AWS CLI profiles and credential provider chain.
- AWS SDK for JavaScript v3 or Python Boto3 (choose one for a given backend).
- API request/response patterns, pagination, retries, throttling, and idempotency.
- Environment variables and secret management.
- Infrastructure as Code and repeatable deployments.

Start here:
- [AWS CLI User Guide](https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-welcome.html)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [Boto3 documentation](https://boto3.amazonaws.com/v1/documentation/api/latest/index.html)
- [AWS CloudFormation User Guide](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html)
- [AWS SAM Developer Guide](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/what-is-sam.html)

Practice:
- Make a read-only SDK call.
- Handle pagination and AccessDenied.
- Write a small Lambda handler and test it locally.
- Deploy a small serverless API using an official tutorial, then delete its resources.

## Level 4 — AI on AWS

Learn:
- Foundation models, inference, tokens, latency, and model access.
- Amazon Bedrock model availability by Region and model-specific capabilities.
- Converse API messages and streaming.
- Tool use: model proposes a tool call; application validates and executes it; result is returned to the model.
- Structured output validation, prompt injection, and sensitive-data handling.

Start here:
- [Amazon Bedrock User Guide](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)
- [Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html)
- [Tool use with Converse](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html)
- [Bedrock model access and supported Regions](https://docs.aws.amazon.com/bedrock/latest/userguide/models-regions.html)
- [Amazon Bedrock pricing](https://aws.amazon.com/bedrock/pricing/)

Practice:
- Send a simple Converse request.
- Define one harmless read-only tool with a strict input schema.
- Validate model-proposed arguments before execution.
- Return tool results and ask the model to explain them.

## Level 5 — Production operations and architecture

Learn:
- Well-Architected pillars: operational excellence, security, reliability, performance efficiency, cost optimization, sustainability.
- Observability, distributed tracing, structured logs, metrics, alarms.
- Availability, retries, backoff, rate limits, queues, and failure isolation.
- Encryption, data classification, auditability, and incident response.
- Cost estimation, budgets, quotas, and cleanup.

Start here:
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
- [AWS Architecture Center](https://aws.amazon.com/architecture/)
- [AWS Pricing Calculator](https://calculator.aws/)
- [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html)
- [AWS CloudTrail User Guide](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html)

## Level 6 — Advanced topics (after the MVP)

Study only when the product needs them:
- Multi-account governance and AWS Organizations.
- IAM Identity Center and federation.
- Event-driven workflows with EventBridge, SQS, and Step Functions.
- Containers with ECS/Fargate or EKS.
- Advanced networking and private connectivity.
- Multi-Region resilience and disaster recovery.
- Bedrock Agents, Knowledge Bases, Guardrails, and evaluation.
- Policy-as-code and infrastructure drift detection.

## How to study each service

For every AWS service, answer these questions before using it:
1. What problem does it solve?
2. What are its core resources and terminology?
3. What does it cost, and what can generate unexpected charges?
4. What permissions does it need?
5. What are the common failure modes?
6. How do I observe and verify it?
7. How do I clean up the resources?

## Cost and account safety

AWS pricing and free-tier eligibility change. Check the current pricing page before creating resources. Set a budget alert, use a dedicated development identity, select a Region deliberately, and delete resources after labs. A budget alert is not a hard spending cap. Never assume a service is free because a tutorial is free.
