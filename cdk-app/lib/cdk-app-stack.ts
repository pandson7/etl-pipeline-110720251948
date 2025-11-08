import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as glue from 'aws-cdk-lib/aws-glue';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class EtlPipelineStack110720251948 extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '110720251948';

    // S3 Buckets
    const inputBucket = new s3.Bucket(this, `InputBucket${suffix}`, {
      bucketName: `etl-input-bucket-${suffix}`,
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const outputBucket = new s3.Bucket(this, `OutputBucket${suffix}`, {
      bucketName: `etl-output-bucket-${suffix}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // DynamoDB Table
    const jobsTable = new dynamodb.Table(this, `JobsTable${suffix}`, {
      tableName: `etl-jobs-${suffix}`,
      partitionKey: { name: 'jobId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    jobsTable.addGlobalSecondaryIndex({
      indexName: 'status-index',
      partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      readCapacity: 5,
      writeCapacity: 5,
    });

    // Glue Job Role
    const glueRole = new iam.Role(this, `GlueRole${suffix}`, {
      assumedBy: new iam.ServicePrincipal('glue.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSGlueServiceRole'),
      ],
    });

    inputBucket.grantRead(glueRole);
    outputBucket.grantWrite(glueRole);
    jobsTable.grantWriteData(glueRole);

    // Glue Job
    const glueJob = new glue.CfnJob(this, `GlueJob${suffix}`, {
      name: `etl-parquet-to-json-${suffix}`,
      role: glueRole.roleArn,
      command: {
        name: 'pythonshell',
        pythonVersion: '3.9',
        scriptLocation: `s3://${outputBucket.bucketName}/scripts/etl_job.py`,
      },
      defaultArguments: {
        '--job-language': 'python',
        '--INPUT_BUCKET': inputBucket.bucketName,
        '--OUTPUT_BUCKET': outputBucket.bucketName,
        '--JOBS_TABLE': jobsTable.tableName,
      },
      maxCapacity: 1,
    });

    // Lambda Function
    const apiFunction = new lambda.Function(this, `ApiFunction${suffix}`, {
      functionName: `etl-api-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { DynamoDBClient, PutItemCommand, GetItemCommand, ScanCommand } = require('@aws-sdk/client-dynamodb');
const { GlueClient, StartJobRunCommand, GetJobRunCommand } = require('@aws-sdk/client-glue');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');

const s3 = new S3Client({});
const dynamodb = new DynamoDBClient({});
const glue = new GlueClient({});

const INPUT_BUCKET = process.env.INPUT_BUCKET;
const OUTPUT_BUCKET = process.env.OUTPUT_BUCKET;
const JOBS_TABLE = process.env.JOBS_TABLE;
const GLUE_JOB_NAME = process.env.GLUE_JOB_NAME;

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  try {
    const path = event.path;
    const method = event.httpMethod;

    if (method === 'POST' && path === '/api/jobs') {
      return await createJob(event);
    } else if (method === 'GET' && path === '/api/jobs') {
      return await listJobs();
    } else if (method === 'GET' && path.startsWith('/api/jobs/')) {
      const jobId = path.split('/')[3];
      if (path.endsWith('/download')) {
        return await downloadFile(jobId.replace('/download', ''));
      } else {
        return await getJob(jobId);
      }
    }

    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: 'Not found' }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    };
  }
};

async function createJob(event) {
  const jobId = uuidv4();
  const body = JSON.parse(event.body);
  const fileName = body.fileName;
  
  if (!fileName.endsWith('.parquet')) {
    return {
      statusCode: 400,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Only parquet files are allowed' }),
    };
  }

  const uploadUrl = await getSignedUrl(s3, new PutObjectCommand({
    Bucket: INPUT_BUCKET,
    Key: \`\${jobId}/\${fileName}\`,
    ContentType: 'application/octet-stream',
  }), { expiresIn: 3600 });

  await dynamodb.send(new PutItemCommand({
    TableName: JOBS_TABLE,
    Item: {
      jobId: { S: jobId },
      status: { S: 'PENDING' },
      inputFile: { S: \`\${jobId}/\${fileName}\` },
      createdAt: { S: new Date().toISOString() },
      updatedAt: { S: new Date().toISOString() },
    },
  }));

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ jobId, uploadUrl }),
  };
}

async function listJobs() {
  const result = await dynamodb.send(new ScanCommand({
    TableName: JOBS_TABLE,
  }));

  const jobs = result.Items.map(item => ({
    jobId: item.jobId.S,
    status: item.status.S,
    inputFile: item.inputFile?.S,
    outputFile: item.outputFile?.S,
    createdAt: item.createdAt.S,
    updatedAt: item.updatedAt.S,
    errorMessage: item.errorMessage?.S,
  }));

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ jobs }),
  };
}

async function getJob(jobId) {
  const result = await dynamodb.send(new GetItemCommand({
    TableName: JOBS_TABLE,
    Key: { jobId: { S: jobId } },
  }));

  if (!result.Item) {
    return {
      statusCode: 404,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Job not found' }),
    };
  }

  const job = {
    jobId: result.Item.jobId.S,
    status: result.Item.status.S,
    inputFile: result.Item.inputFile?.S,
    outputFile: result.Item.outputFile?.S,
    createdAt: result.Item.createdAt.S,
    updatedAt: result.Item.updatedAt.S,
    errorMessage: result.Item.errorMessage?.S,
    recordsProcessed: result.Item.recordsProcessed?.N,
  };

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ job }),
  };
}

async function downloadFile(jobId) {
  const result = await dynamodb.send(new GetItemCommand({
    TableName: JOBS_TABLE,
    Key: { jobId: { S: jobId } },
  }));

  if (!result.Item || !result.Item.outputFile) {
    return {
      statusCode: 404,
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({ error: 'Output file not found' }),
    };
  }

  const downloadUrl = await getSignedUrl(s3, new GetObjectCommand({
    Bucket: OUTPUT_BUCKET,
    Key: result.Item.outputFile.S,
  }), { expiresIn: 3600 });

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ downloadUrl }),
  };
}
      `),
      environment: {
        INPUT_BUCKET: inputBucket.bucketName,
        OUTPUT_BUCKET: outputBucket.bucketName,
        JOBS_TABLE: jobsTable.tableName,
        GLUE_JOB_NAME: glueJob.name!,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Grant permissions to Lambda
    inputBucket.grantReadWrite(apiFunction);
    outputBucket.grantReadWrite(apiFunction);
    jobsTable.grantReadWriteData(apiFunction);
    
    apiFunction.addToRolePolicy(new iam.PolicyStatement({
      actions: ['glue:StartJobRun', 'glue:GetJobRun'],
      resources: [`arn:aws:glue:${this.region}:${this.account}:job/${glueJob.name}`],
    }));

    // API Gateway
    const api = new apigateway.RestApi(this, `EtlApi${suffix}`, {
      restApiName: `etl-pipeline-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    const integration = new apigateway.LambdaIntegration(apiFunction);
    api.root.addProxy({
      defaultIntegration: integration,
      anyMethod: true,
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'InputBucketName', {
      value: inputBucket.bucketName,
      description: 'Input S3 Bucket Name',
    });

    new cdk.CfnOutput(this, 'OutputBucketName', {
      value: outputBucket.bucketName,
      description: 'Output S3 Bucket Name',
    });
  }
}
