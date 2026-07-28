import { Stack, StackProps, RemovalPolicy, CfnOutput, Duration } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';

interface ReportsStackProps extends StackProps {
  // GitHub's OIDC "sub" claim now includes immutable numeric IDs alongside
  // the names (repo:owner@orgId/repo@repoId:ref:refs/heads/branch), not just
  // "owner/repo" — pin the full subject here, found via a CloudTrail
  // AssumeRoleWithWebIdentity AccessDenied event on first deploy.
  githubSubject: string;
}

export class ReportsStack extends Stack {
  constructor(scope: Construct, id: string, props: ReportsStackProps) {
    super(scope, id, props);

    const bucket = new s3.Bucket(this, 'ReportsBucket', {
      bucketName: `saucedemo-playwright-reports-${this.account}`,
      websiteIndexDocument: 'index.html',
      publicReadAccess: true,
      blockPublicAccess: new s3.BlockPublicAccess({
        blockPublicAcls: true,
        ignorePublicAcls: true,
        blockPublicPolicy: false,
        restrictPublicBuckets: false,
      }),
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [
        {
          id: 'expire-old-runs',
          prefix: 'runs/',
          expiration: Duration.days(30),
        },
      ],
    });

    // GitHub's OIDC provider thumbprint is validated by AWS itself since
    // Aug 2023; CDK still wants a value here, this is the well-known one.
    const githubOidcProvider = new iam.OpenIdConnectProvider(this, 'GitHubOidcProvider', {
      url: 'https://token.actions.githubusercontent.com',
      clientIds: ['sts.amazonaws.com'],
    });

    const deployRole = new iam.Role(this, 'GitHubActionsDeployRole', {
      roleName: 'saucedemo-playwright-ci-deploy',
      assumedBy: new iam.FederatedPrincipal(
        githubOidcProvider.openIdConnectProviderArn,
        {
          StringEquals: {
            'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
            'token.actions.githubusercontent.com:sub': props.githubSubject,
          },
        },
        'sts:AssumeRoleWithWebIdentity'
      ),
      maxSessionDuration: Duration.hours(1),
      description: `Assumed by GitHub Actions (${props.githubSubject}) to publish Playwright reports`,
    });

    bucket.grantPut(deployRole);
    bucket.grantRead(deployRole);
    deployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ['s3:ListBucket'],
        resources: [bucket.bucketArn],
      })
    );

    new CfnOutput(this, 'BucketWebsiteUrl', { value: bucket.bucketWebsiteUrl });
    new CfnOutput(this, 'BucketName', { value: bucket.bucketName });
    new CfnOutput(this, 'DeployRoleArn', { value: deployRole.roleArn });
  }
}
