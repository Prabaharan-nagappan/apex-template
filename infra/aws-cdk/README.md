# AWS deployment (optional, CDK)

This template runs on Vercel by default and Cloudflare Pages via the branch
config in `../cloudflare`. For AWS, deploy the standalone Next.js server
(see root `Dockerfile`) behind CloudFront:

```
CloudFront (edge cache + WAF)
   └── ALB
        └── ECS Fargate service (Docker image from Dockerfile)
             ├── RDS PostgreSQL (Multi-AZ) + read replica
             └── ElastiCache (Redis)
```

Recommended CDK stacks (to scaffold with `cdk init app --language typescript`):
- `NetworkStack` — VPC, subnets, security groups
- `DataStack` — RDS primary + read replica, ElastiCache, Secrets Manager
- `AppStack` — ECS Fargate + ALB + CloudFront distribution + WAFv2 WebACL

Set `output: 'standalone'` (already configured) so the container is minimal.
This directory is intentionally a documented scaffold, not generated IaC —
generate it in your own AWS account so account-specific values stay out of git.
