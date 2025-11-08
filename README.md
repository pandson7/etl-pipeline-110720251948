# ETL Pipeline - Parquet to JSON Converter

A complete AWS-based ETL pipeline solution that processes parquet files, transforms them to JSON format, and provides a web interface for job management and monitoring.

## 🏗️ Architecture Overview

This solution implements a serverless ETL pipeline using AWS services:

- **AWS S3**: Input/output file storage
- **AWS Glue**: ETL job execution for data transformation
- **AWS Lambda**: API backend for job management
- **Amazon DynamoDB**: Job metadata and status tracking
- **Amazon API Gateway**: REST API endpoints
- **React.js**: Frontend dashboard for job monitoring

## 📋 Features

- ✅ **File Upload**: Secure parquet file upload with drag-and-drop interface
- ✅ **ETL Processing**: Automated parquet to JSON conversion using AWS Glue
- ✅ **Real-time Monitoring**: Live job status updates and progress tracking
- ✅ **Job Management**: Complete job lifecycle management (create, trigger, monitor)
- ✅ **Download Results**: Direct download of processed JSON files
- ✅ **Error Handling**: Comprehensive error reporting and logging
- ✅ **Security**: IAM roles, S3 bucket policies, and pre-signed URLs

## 🚀 Quick Start

### Prerequisites

- AWS CLI configured with appropriate permissions
- Node.js 18+ and npm
- AWS CDK CLI installed (`npm install -g aws-cdk`)
- Python 3.9+ (for Glue job development)

### 1. Clone the Repository

```bash
git clone https://github.com/pandson7/etl-pipeline-110720251948.git
cd etl-pipeline-110720251948
```

### 2. Deploy Infrastructure

```bash
cd cdk-app
npm install
cdk bootstrap  # First time only
cdk deploy
```

### 3. Start Frontend Application

```bash
cd ../frontend
npm install
npm start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
etl-pipeline-110720251948/
├── cdk-app/                    # AWS CDK Infrastructure
│   ├── lib/
│   │   └── cdk-app-stack.ts   # Main CDK stack definition
│   ├── bin/
│   │   └── cdk-app.ts         # CDK app entry point
│   └── test/                  # Infrastructure tests
├── src/                       # Backend Code
│   ├── index.js              # Lambda API function
│   ├── etl_job.py            # Glue ETL job script
│   └── package.json          # Lambda dependencies
├── frontend/                  # React Application
│   ├── src/
│   │   ├── App.tsx           # Main React component
│   │   └── index.tsx         # React entry point
│   └── public/               # Static assets
├── specs/                     # Project Specifications
├── tasks/                     # Development Tasks
├── generated-diagrams/        # Architecture Diagrams
├── pricing/                   # Cost Analysis
└── README.md                 # This file
```

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/jobs` | List all ETL jobs |
| `POST` | `/api/jobs` | Create new job and get upload URL |
| `GET` | `/api/jobs/{jobId}` | Get specific job details |
| `POST` | `/api/jobs/{jobId}/trigger` | Trigger ETL processing |
| `GET` | `/api/jobs/{jobId}/download` | Get download URL for output |

## 💻 Usage

### 1. Upload Parquet File
- Navigate to the web interface
- Drag and drop a parquet file or click to browse
- File will be uploaded to S3 and a job will be created

### 2. Monitor Processing
- View job status in real-time on the dashboard
- Status updates automatically every 5 seconds
- Click on job rows for detailed information

### 3. Download Results
- Once processing is complete, click the download button
- JSON file will be downloaded directly to your browser

## 🏛️ Infrastructure Components

### AWS Resources Created

- **S3 Buckets**: 
  - `etl-input-bucket-110720251948` (input files)
  - `etl-output-bucket-110720251948` (processed files)
- **DynamoDB Table**: `etl-jobs-110720251948` (job metadata)
- **Lambda Function**: `etl-api-110720251948` (API backend)
- **Glue Job**: `etl-parquet-to-json-110720251948` (ETL processing)
- **API Gateway**: REST API with CORS enabled
- **IAM Roles**: Least privilege access for all components

### Security Features

- **IAM Roles**: Service-specific roles with minimal required permissions
- **S3 Bucket Policies**: Secure access controls and encryption
- **Pre-signed URLs**: Time-limited file access (1 hour expiration)
- **CORS Configuration**: Proper cross-origin resource sharing setup

## 📊 Cost Analysis

Estimated monthly costs for moderate usage (100 jobs/month, 1GB average file size):

- **S3 Storage**: ~$0.50
- **Lambda Execution**: ~$2.00
- **Glue Jobs**: ~$15.00
- **DynamoDB**: ~$1.00
- **API Gateway**: ~$1.00

**Total**: ~$19.50/month

See [pricing/etl_pipeline_cost_analysis.md](pricing/etl_pipeline_cost_analysis.md) for detailed breakdown.

## 🧪 Testing

The solution has been thoroughly tested with:

- **Sample Data**: NYC taxi trip data (20.6MB parquet file)
- **End-to-End Testing**: Complete workflow from upload to download
- **Error Scenarios**: Invalid files, network issues, processing failures
- **Performance Testing**: Large file processing capabilities

## 🔍 Monitoring and Logging

- **CloudWatch Logs**: Comprehensive logging for all components
- **Job Status Tracking**: Real-time status updates in DynamoDB
- **Error Reporting**: Detailed error messages and stack traces
- **Performance Metrics**: Processing time and file size tracking

## 🛠️ Development

### Local Development

1. **Backend Development**:
   ```bash
   cd src
   npm install
   # Test Lambda function locally
   ```

2. **Frontend Development**:
   ```bash
   cd frontend
   npm start
   # Runs on http://localhost:3000
   ```

3. **Infrastructure Changes**:
   ```bash
   cd cdk-app
   cdk diff    # Preview changes
   cdk deploy  # Apply changes
   ```

### Testing

```bash
# Run CDK tests
cd cdk-app
npm test

# Run frontend tests
cd frontend
npm test
```

## 📈 Performance Considerations

- **File Size Limits**: Supports files up to 5GB (S3 multipart upload)
- **Concurrent Jobs**: Multiple jobs can run simultaneously
- **Scalability**: Auto-scaling with AWS Glue DPU allocation
- **Optimization**: Efficient parquet reading with column pruning

## 🔧 Configuration

### Environment Variables

The Lambda function uses these environment variables (automatically set by CDK):

- `INPUT_BUCKET`: S3 bucket for input files
- `OUTPUT_BUCKET`: S3 bucket for output files
- `JOBS_TABLE`: DynamoDB table for job tracking
- `GLUE_JOB_NAME`: Name of the Glue ETL job

### Customization

- **File Formats**: Extend to support additional input formats
- **Transformations**: Modify Glue job for custom data transformations
- **UI Themes**: Customize React components and styling
- **Notifications**: Add SNS/SES for job completion notifications

## 🚨 Troubleshooting

### Common Issues

1. **Upload Fails**: Check S3 bucket permissions and CORS configuration
2. **Job Stuck in PENDING**: Verify Glue job permissions and IAM roles
3. **API Errors**: Check CloudWatch logs for Lambda function errors
4. **Frontend Issues**: Ensure API Gateway URL is correctly configured

### Debug Steps

1. Check CloudWatch logs for each service
2. Verify IAM permissions for cross-service access
3. Test API endpoints directly using curl or Postman
4. Monitor DynamoDB for job status updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- AWS CDK team for excellent infrastructure-as-code tools
- React community for comprehensive frontend framework
- AWS Glue team for powerful ETL capabilities

## 📞 Support

For questions or issues:

1. Check the [troubleshooting section](#-troubleshooting)
2. Review CloudWatch logs for error details
3. Open an issue in this repository
4. Contact the development team

---

**Built with ❤️ using AWS CDK, React, and modern serverless technologies**
