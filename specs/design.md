# Technical Design Document

## System Overview

The ETL Pipeline system consists of a React frontend, Node.js backend API, AWS Glue for data processing, S3 for file storage, and DynamoDB for metadata management. The system processes parquet files and transforms them to JSON format with comprehensive job tracking.

## Architecture Components

### Frontend Layer
- **Technology**: React.js hosted locally
- **Purpose**: User interface for file upload, job management, and result viewing
- **Key Features**: File upload component, job dashboard, status monitoring

### Backend API Layer
- **Technology**: Node.js with Express framework
- **Runtime**: AWS Lambda with Node.js runtime
- **Purpose**: REST API for job management, file operations, and metadata access
- **Database**: DynamoDB for job metadata and status tracking

### Data Processing Layer
- **Technology**: AWS Glue
- **Purpose**: ETL job execution, parquet to JSON transformation
- **Scaling**: Automatic scaling based on job queue

### Storage Layer
- **Input Storage**: S3 bucket for parquet files
- **Output Storage**: S3 bucket for transformed JSON files
- **Metadata Storage**: DynamoDB for job tracking and metadata

## System Architecture Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Node.js API    │    │   AWS Glue      │
│   (Local Host)  │───▶│   (Lambda)      │───▶│   ETL Jobs      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   DynamoDB      │    │      S3         │
                       │   (Metadata)    │    │  (Files)        │
                       └─────────────────┘    └─────────────────┘
```

## Data Flow Sequence

### File Upload and Job Creation
```
User → Frontend → API → S3 (upload) → DynamoDB (create job record) → Response
```

### ETL Job Execution
```
API → Glue (start job) → S3 (read parquet) → Transform → S3 (write JSON) → DynamoDB (update status)
```

### Status Monitoring
```
Frontend → API → DynamoDB (query status) → Response → UI Update
```

## Database Schema

### DynamoDB Table: etl-jobs
```
{
  "jobId": "string (partition key)",
  "status": "string", // PENDING, RUNNING, COMPLETED, FAILED
  "inputFile": "string",
  "outputFile": "string",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "glueJobId": "string",
  "errorMessage": "string",
  "recordsProcessed": "number",
  "fileSize": "number"
}
```

## API Endpoints

### POST /api/jobs
- **Purpose**: Create new ETL job
- **Input**: File upload (multipart/form-data)
- **Output**: Job ID and status

### GET /api/jobs
- **Purpose**: List all jobs
- **Output**: Array of job objects with status

### GET /api/jobs/{jobId}
- **Purpose**: Get specific job details
- **Output**: Complete job information

### GET /api/jobs/{jobId}/download
- **Purpose**: Download transformed JSON file
- **Output**: Pre-signed S3 URL

## AWS Glue Job Configuration

### Job Properties
- **Type**: Python Shell
- **Python Version**: 3.9
- **Worker Type**: Standard
- **Number of Workers**: Auto-scaling (1-10)

### Transformation Logic
1. Read parquet file from S3 input bucket
2. Convert parquet data to JSON format
3. Maintain data type integrity during conversion
4. Write JSON output to S3 output bucket
5. Update job metadata in DynamoDB

## Security Considerations

### IAM Roles and Policies
- **Glue Execution Role**: S3 read/write, DynamoDB update permissions
- **Lambda Execution Role**: S3 access, DynamoDB read/write, Glue job management
- **S3 Bucket Policies**: Restrict access to authorized services only

### Data Protection
- **Encryption**: S3 server-side encryption enabled
- **Access Control**: Pre-signed URLs for file downloads with expiration
- **Network Security**: VPC endpoints for service communication

## Deployment Architecture

### Infrastructure as Code
- **Tool**: AWS CDK
- **Language**: TypeScript
- **Components**: Lambda functions, S3 buckets, DynamoDB table, Glue jobs, IAM roles

### Resource Organization
```
etl-pipeline-stack/
├── s3-buckets/
│   ├── input-bucket
│   └── output-bucket
├── lambda-functions/
│   └── api-handler
├── dynamodb-table/
│   └── etl-jobs
└── glue-jobs/
    └── parquet-to-json-transformer
```

## Performance Considerations

### Scalability
- **Concurrent Jobs**: Support up to 50 concurrent Glue jobs
- **File Size Limits**: Maximum 1GB per parquet file
- **API Rate Limiting**: 100 requests per minute per user

### Monitoring
- **CloudWatch Metrics**: Job success/failure rates, processing times
- **Logging**: Comprehensive logging for debugging and audit trails
- **Alerting**: Notifications for job failures and system errors

## Error Handling

### Job Failure Scenarios
1. **Invalid File Format**: Validation at upload time
2. **Glue Job Failures**: Retry mechanism with exponential backoff
3. **S3 Access Issues**: Proper error logging and user notification
4. **DynamoDB Throttling**: Automatic retry with backoff

### Recovery Mechanisms
- **Failed Job Retry**: Manual retry option through UI
- **Partial Processing**: Resume from last successful checkpoint
- **Data Integrity**: Validation checks before and after transformation
