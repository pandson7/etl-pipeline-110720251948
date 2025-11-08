# ETL Pipeline Solution Cost Analysis Estimate Report

## Service Overview

ETL Pipeline Solution is a fully managed, serverless service that allows you to This project uses multiple AWS services.. This service follows a pay-as-you-go pricing model, making it cost-effective for various workloads.

## Pricing Model

This cost analysis estimate is based on the following pricing model:
- **ON DEMAND** pricing (pay-as-you-go) unless otherwise specified
- Standard service configurations without reserved capacity or savings plans
- No caching or optimization techniques applied

## Assumptions

- Standard ON DEMAND pricing model for all services
- US East (N. Virginia) region pricing
- Processing 100 parquet files per month (average 50MB each)
- Each ETL job runs for approximately 5 minutes
- Lambda functions handle API requests with 512MB memory allocation
- DynamoDB uses on-demand billing mode
- S3 storage includes both input parquet files and output JSON files
- No reserved capacity or savings plans applied

## Limitations and Exclusions

- Data transfer costs between regions
- CloudWatch logging and monitoring costs
- VPC endpoint costs if used
- Development and testing environment costs
- IAM and security service costs
- Frontend hosting costs (React app runs locally)

## Cost Breakdown

### Unit Pricing Details

| Service | Resource Type | Unit | Price | Free Tier |
|---------|--------------|------|-------|------------|
| AWS Lambda (API Backend) | Requests | request | $0.0000002 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| AWS Lambda (API Backend) | Compute | GB-second | $0.0000166667 | First 12 months: 1M requests/month and 400,000 GB-seconds/month free |
| AWS Glue (ETL Processing) | Standard Dpu | DPU-hour | $0.44 | No free tier for AWS Glue |
| AWS Glue (ETL Processing) | Minimum Billing | job | 10 minutes minimum | No free tier for AWS Glue |
| Amazon S3 (File Storage) | Standard Storage | GB-month (first 50TB) | $0.023 | First 12 months: 5GB Standard storage free |
| Amazon S3 (File Storage) | Put Requests | 1,000 PUT requests | $0.0005 | First 12 months: 5GB Standard storage free |
| Amazon S3 (File Storage) | Get Requests | 1,000 GET requests | $0.0004 | First 12 months: 5GB Standard storage free |
| Amazon DynamoDB (Metadata Storage) | Storage | GB-month (beyond 25GB free) | $0.25 | First 12 months: 25GB storage, 25 RCU, 25 WCU free |
| Amazon DynamoDB (Metadata Storage) | Read Requests | million read request read requests | $0.125 | First 12 months: 25GB storage, 25 RCU, 25 WCU free |
| Amazon DynamoDB (Metadata Storage) | Write Requests | million write request write requests | $0.625 | First 12 months: 25GB storage, 25 RCU, 25 WCU free |

### Cost Calculation

| Service | Usage | Calculation | Monthly Cost |
|---------|-------|-------------|-------------|
| AWS Lambda (API Backend) | 6,000 API requests per month with 512MB memory, 2-second average execution time (Requests: 6,000 requests, Compute: 6,000 requests × 2s × 0.5GB = 6,000 GB-seconds) | $0.0000002 × 6,000 requests + $0.0000166667 × 6,000 GB-seconds = $0.38 | $0.38 |
| AWS Glue (ETL Processing) | 100 ETL jobs per month, 5 minutes each, using standard DPU workers (Dpu Hours: 100 jobs × 10 minutes × 2 DPUs = 33.33 DPU-hours) | $0.44 × 33.33 DPU-hours = $36.67 | $36.67 |
| Amazon S3 (File Storage) | 10GB total storage (5GB input parquet + 5GB output JSON files) (Storage: 10 GB-months, Put Requests: 200 PUT requests, Get Requests: 6,000 GET requests) | $0.023 × 10GB + $0.0005 × 0.2K PUTs + $0.0004 × 6K GETs = $0.23 | $0.23 |
| Amazon DynamoDB (Metadata Storage) | Job metadata tracking with on-demand billing, 6,000 reads and 200 writes per month (Storage: 1 GB-month, Read Requests: 6,000 read request units, Write Requests: 200 write request units) | $0.25 × 1GB + $0.125 × 0.006M reads + $0.625 × 0.0002M writes = $0.88 | $0.88 |
| **Total** | **All services** | **Sum of all calculations** | **$38.16/month** |

### Free Tier

Free tier information by service:
- **AWS Lambda (API Backend)**: First 12 months: 1M requests/month and 400,000 GB-seconds/month free
- **AWS Glue (ETL Processing)**: No free tier for AWS Glue
- **Amazon S3 (File Storage)**: First 12 months: 5GB Standard storage free
- **Amazon DynamoDB (Metadata Storage)**: First 12 months: 25GB storage, 25 RCU, 25 WCU free

## Cost Scaling with Usage

The following table illustrates how cost estimates scale with different usage levels:

| Service | Low Usage | Medium Usage | High Usage |
|---------|-----------|--------------|------------|
| AWS Lambda (API Backend) | $0/month | $0/month | $0/month |
| AWS Glue (ETL Processing) | $18/month | $36/month | $73/month |
| Amazon S3 (File Storage) | $0/month | $0/month | $0/month |
| Amazon DynamoDB (Metadata Storage) | $0/month | $0/month | $1/month |

### Key Cost Factors

- **AWS Lambda (API Backend)**: 6,000 API requests per month with 512MB memory, 2-second average execution time
- **AWS Glue (ETL Processing)**: 100 ETL jobs per month, 5 minutes each, using standard DPU workers
- **Amazon S3 (File Storage)**: 10GB total storage (5GB input parquet + 5GB output JSON files)
- **Amazon DynamoDB (Metadata Storage)**: Job metadata tracking with on-demand billing, 6,000 reads and 200 writes per month

## Projected Costs Over Time

The following projections show estimated monthly costs over a 12-month period based on different growth patterns:

Base monthly cost calculation:

| Service | Monthly Cost |
|---------|-------------|
| AWS Lambda (API Backend) | $0.38 |
| AWS Glue (ETL Processing) | $36.67 |
| Amazon S3 (File Storage) | $0.23 |
| Amazon DynamoDB (Metadata Storage) | $0.88 |
| **Total Monthly Cost** | **$38** |

| Growth Pattern | Month 1 | Month 3 | Month 6 | Month 12 |
|---------------|---------|---------|---------|----------|
| Steady | $38/mo | $38/mo | $38/mo | $38/mo |
| Moderate | $38/mo | $42/mo | $48/mo | $65/mo |
| Rapid | $38/mo | $46/mo | $61/mo | $108/mo |

* Steady: No monthly growth (1.0x)
* Moderate: 5% monthly growth (1.05x)
* Rapid: 10% monthly growth (1.1x)

## Detailed Cost Analysis

### Pricing Model

ON DEMAND


### Exclusions

- Data transfer costs between regions
- CloudWatch logging and monitoring costs
- VPC endpoint costs if used
- Development and testing environment costs
- IAM and security service costs
- Frontend hosting costs (React app runs locally)

### Recommendations

#### Immediate Actions

- Consider using AWS Glue Flex jobs ($0.29/DPU-hour) instead of standard jobs for cost savings
- Implement S3 Intelligent Tiering for long-term storage cost optimization
- Use DynamoDB provisioned capacity if usage patterns become predictable
- Optimize Lambda memory allocation based on actual usage patterns
#### Best Practices

- Monitor AWS Glue job execution times and optimize for shorter runs
- Implement S3 lifecycle policies to transition old files to cheaper storage classes
- Use CloudWatch metrics to track actual usage and adjust estimates
- Consider Reserved Capacity for DynamoDB if usage grows significantly
- Implement proper error handling to avoid unnecessary retries and costs



## Cost Optimization Recommendations

### Immediate Actions

- Consider using AWS Glue Flex jobs ($0.29/DPU-hour) instead of standard jobs for cost savings
- Implement S3 Intelligent Tiering for long-term storage cost optimization
- Use DynamoDB provisioned capacity if usage patterns become predictable

### Best Practices

- Monitor AWS Glue job execution times and optimize for shorter runs
- Implement S3 lifecycle policies to transition old files to cheaper storage classes
- Use CloudWatch metrics to track actual usage and adjust estimates

## Conclusion

By following the recommendations in this report, you can optimize your ETL Pipeline Solution costs while maintaining performance and reliability. Regular monitoring and adjustment of your usage patterns will help ensure cost efficiency as your workload evolves.
