# infra

CDK (TypeScript) stack behind this repo's CI. Deploys:

- An **S3 bucket** configured as a public static website — root always mirrors the latest Playwright HTML report; each run is also archived under `runs/<run-number>-<sha>/` for 30 days.
- A **GitHub OIDC provider** + an **IAM role** that only `micaelajara/saucedemo-playwright-ci` can assume, only from the `main` branch, only to write to this bucket. No long-lived AWS credentials are stored anywhere — the GitHub Actions workflow authenticates via short-lived, per-run OIDC tokens (`aws-actions/configure-aws-credentials`).

## Deploy

```
npm install
npx cdk bootstrap aws://<account>/<region>   # once per account/region
npx cdk diff                                  # review before deploying
npx cdk deploy
```

## Stack

AWS CDK v2, TypeScript, `aws-iam` (OIDC federation), `aws-s3`.
