# ETL Pipeline Architecture Diagrams

This directory contains AWS architecture diagrams for the ETL Pipeline system that processes parquet files and transforms them to JSON format.

## Generated Diagrams

### 1. ETL Pipeline Architecture (`etl_pipeline_architecture.png`)
**Overview**: High-level system architecture showing all major components and their relationships.

**Components**:
- User interface (React frontend)
- API Gateway for REST endpoints
- Lambda function (Node.js API)
- AWS Glue for ETL processing
- S3 buckets for input/output storage
- DynamoDB for job metadata
- CloudWatch for monitoring

**Data Flow**: User → Frontend → API Gateway → Lambda → Glue → S3/DynamoDB

### 2. ETL Pipeline Data Flow (`etl_data_flow.png`)
**Overview**: Detailed data flow diagram showing the step-by-step process of file upload, processing, and job tracking.

**Process Steps**:
1. User uploads parquet file through React app
2. Lambda creates job record in DynamoDB
3. Lambda starts Glue ETL job
4. Glue reads parquet from S3 input bucket
5. Glue transforms and writes JSON to S3 output bucket
6. Glue updates job status in DynamoDB

**Monitoring**: All components send logs and metrics to CloudWatch

### 3. ETL Security Architecture (`etl_security_architecture.png`)
**Overview**: Security-focused diagram showing IAM roles, encryption, and audit trails.

**Security Features**:
- **IAM Roles**: Separate execution roles for Lambda and Glue with least-privilege permissions
- **Encryption**: S3 server-side encryption and DynamoDB encryption at rest using KMS
- **Audit Trail**: CloudTrail logging for all API calls and service interactions
- **Access Control**: Role-based access with specific permissions for each service

## Technical Implementation Details

### Storage Architecture
- **Input Bucket**: Stores uploaded parquet files with versioning enabled
- **Output Bucket**: Contains transformed JSON files with lifecycle policies
- **DynamoDB**: Tracks job metadata, status, and processing statistics

### Processing Architecture
- **Lambda Function**: Handles API requests, file uploads, and job orchestration
- **Glue ETL Jobs**: Python-based transformation jobs with auto-scaling capabilities
- **API Gateway**: Provides RESTful endpoints with throttling and authentication

### Security Architecture
- **Encryption**: All data encrypted in transit and at rest
- **IAM**: Fine-grained permissions with service-specific roles
- **Monitoring**: Comprehensive logging and alerting through CloudWatch

## File Locations
All diagrams are stored in: `/home/pandson/echo-architect-artifacts/etl-pipeline-110720251948/generated-diagrams/`

## Usage
These diagrams can be used for:
- System documentation
- Architecture reviews
- Deployment planning
- Security assessments
- Team onboarding
