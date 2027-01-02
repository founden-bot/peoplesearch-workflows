# PeopleSearch.im AWS Marketplace Starter Kit (Bedrock Agents, AWS Lambda, SAM)

Deploy pay-as-you-go B2B people search, hiring-manager discovery, and live SMTP-verified work email enrichment inside **Amazon Bedrock Agents**, **AWS Lambda**, **AWS Step Functions**, or **AWS Strands Agents**, billed hourly on your consolidated AWS invoice under the **Standard Contract for AWS Marketplace (SCMP)**.

- **AWS Marketplace listing:** https://aws.amazon.com/marketplace/pp/prodview-3bsgvq5u3xnpm (Product code: `2o34wh4q0a4kp908kxg5k170k`)
- **AWS billing rate:** `$0.04` per credit metered hourly (`$0` upfront, `$0` seat fees, no minimum; unfound work emails refunded automatically)
- **Self-serve Stripe alternative:** Credit packs from `$5` (100 cr; 150 cr with +50% Welcome bonus in first 7 days) to `$499` (19,000 cr), or **Growth Monthly Rollover** (`$49/mo` for 1,800 cr, `$39.20` Month 1 through Jan 31, 2027) at https://peoplesearch.im/pricing
- **Interactive AWS cost estimator:** https://peoplesearch.im/developers/aws-marketplace

## Files in this starter kit

| File | Purpose |
| --- | --- |
| `bedrock-action-group-openapi.yaml` | OpenAPI 3.0 Action Group schema for Amazon Bedrock Agents (`/api/v1/search`, `/api/v1/companies/people`, `/api/v1/deliver`, `/api/v1/tools/work-email-finder`) |
| `lambda_enricher.py` | Zero-dependency Python 3.12 AWS Lambda handler for Bedrock Agents, EventBridge, SQS, and Step Functions with `newOnly: true` deduplication and `maxCredits` caps |
| `template.yaml` | AWS SAM / CloudFormation deployment template wiring Secrets Manager, IAM, and Lambda |

## 3-minute setup

1. Subscribe on [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-3bsgvq5u3xnpm) and link your account at https://peoplesearch.im/app/aws-marketplace.
2. Create an API key (`sk_sift_...`) at https://peoplesearch.im/developers#api-keys.
3. Deploy the AWS SAM stack:

```bash
sam build
sam deploy --guided --parameter-overrides PeopleSearchApiKey=sk_sift_your_key_here
```

4. Attach `bedrock-action-group-openapi.yaml` to an Amazon Bedrock Agent Action Group backed by the deployed `PeopleSearchEnricherFunction` Lambda ARN.

## Measured accuracy (Q1 2027 external benchmark)

- **85.7%** search match rate across 1,000 external B2B searches (89.0% on industry + geography + role queries)
- **53.4%** live verified work-email hit rate across 953 completed external lookups (**61.1%** Recruiting/HR/Talent, **60.0%** C-Suite/Founders)
- **100%** automatic 1-credit refund whenever no verified work email is found
