# saucedemo-playwright-ci

End-to-end test suite for [saucedemo.com](https://www.saucedemo.com/), Sauce Labs' public demo site for practicing QA automation, with a CI pipeline via GitHub Actions.

Built to show, not just tell: real Page Object Model structure, a green pipeline on every push, and tests that document the site's *intentional* bugs instead of ignoring them.

**Live report:** http://saucedemo-playwright-reports-035920994357.s3-website.us-east-2.amazonaws.com (always the latest run on `main`)

## What it covers

- `tests/login.spec.ts` — valid login, locked-out user, wrong password, empty-field validation.
- `tests/inventory-sorting.spec.ts` — sort by price (asc/desc) and name (Z-A), cart badge count.
- `tests/checkout-flow.spec.ts` — full purchase flow, asserting the order summary math (subtotal + tax = total).
- `tests/known-bugs.spec.ts` — saucedemo ships users with intentional bugs (`problem_user`, `performance_glitch_user`) to practice bug-finding. These tests document that behavior as a regression check, the same way a real suite would flag it if the "bug" ever silently changed.

## Structure

Page Object Model in `pages/` (`LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`), tests in `tests/`.

## Run locally

```
npm install
npx playwright install --with-deps chromium
npm test
npm run report   # opens the last HTML report
```

## CI

Every push/PR to `main` runs the full suite on GitHub Actions (`.github/workflows/playwright.yml`) and uploads the HTML report as a downloadable artifact. On `main`, it's also published to S3 (see below) and archived under `runs/<run-number>-<sha>/` for 30 days — no long-lived AWS credentials involved, the workflow authenticates via GitHub OIDC.

## Infra

`infra/` has the CDK (TypeScript) stack behind the S3 publishing: a public static-website bucket and the OIDC-federated IAM role this repo's `main` branch assumes. See `infra/README.md`.

## Stack

Playwright + TypeScript, Page Object Model, GitHub Actions, AWS CDK, S3, IAM/OIDC.
