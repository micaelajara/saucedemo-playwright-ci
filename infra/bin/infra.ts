#!/usr/bin/env node
import { App } from 'aws-cdk-lib';
import { ReportsStack } from '../lib/reports-stack';

const app = new App();

new ReportsStack(app, 'SaucedemoPlaywrightReportsStack', {
  githubRepo: 'micaelajara/saucedemo-playwright-ci',
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION ?? 'us-east-2',
  },
});
