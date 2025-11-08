import sys
import boto3
import pandas as pd
import json
from datetime import datetime
from awsglue.utils import getResolvedOptions

# Get job parameters
args = getResolvedOptions(sys.argv, ['JOB_NAME', 'INPUT_BUCKET', 'OUTPUT_BUCKET', 'JOBS_TABLE', 'INPUT_KEY', 'JOB_ID'])

# Initialize AWS clients
s3_client = boto3.client('s3')
dynamodb = boto3.resource('dynamodb')

INPUT_BUCKET = args['INPUT_BUCKET']
OUTPUT_BUCKET = args['OUTPUT_BUCKET']
JOBS_TABLE = args['JOBS_TABLE']
INPUT_KEY = args['INPUT_KEY']
JOB_ID = args['JOB_ID']

def update_job_status(job_id, status, error_message=None, output_file=None, records_processed=None):
    """Update job status in DynamoDB"""
    table = dynamodb.Table(JOBS_TABLE)
    update_expression = "SET #status = :status, updatedAt = :updated_at"
    expression_attribute_names = {"#status": "status"}
    expression_attribute_values = {
        ":status": status,
        ":updated_at": datetime.utcnow().isoformat()
    }
    
    if error_message:
        update_expression += ", errorMessage = :error_message"
        expression_attribute_values[":error_message"] = error_message
    
    if output_file:
        update_expression += ", outputFile = :output_file"
        expression_attribute_values[":output_file"] = output_file
    
    if records_processed is not None:
        update_expression += ", recordsProcessed = :records_processed"
        expression_attribute_values[":records_processed"] = records_processed
    
    table.update_item(
        Key={'jobId': job_id},
        UpdateExpression=update_expression,
        ExpressionAttributeNames=expression_attribute_names,
        ExpressionAttributeValues=expression_attribute_values
    )

def main():
    try:
        print(f"Starting ETL job for {INPUT_KEY}")
        
        # Update status to RUNNING
        update_job_status(JOB_ID, "RUNNING")
        
        # Download parquet file from S3
        local_input_path = f"/tmp/{INPUT_KEY.split('/')[-1]}"
        s3_client.download_file(INPUT_BUCKET, INPUT_KEY, local_input_path)
        print(f"Downloaded {INPUT_KEY} to {local_input_path}")
        
        # Read parquet file
        df = pd.read_parquet(local_input_path)
        print(f"Read {len(df)} records from parquet file")
        
        # Convert to JSON
        json_data = df.to_json(orient='records', date_format='iso')
        records = json.loads(json_data)
        
        # Create output file path
        output_key = f"{JOB_ID}/output.json"
        local_output_path = f"/tmp/output.json"
        
        # Write JSON to local file
        with open(local_output_path, 'w') as f:
            json.dump(records, f, indent=2)
        
        # Upload to S3
        s3_client.upload_file(local_output_path, OUTPUT_BUCKET, output_key)
        print(f"Uploaded JSON output to s3://{OUTPUT_BUCKET}/{output_key}")
        
        # Update job status to COMPLETED
        update_job_status(JOB_ID, "COMPLETED", output_file=output_key, records_processed=len(records))
        print("ETL job completed successfully")
        
    except Exception as e:
        error_message = str(e)
        print(f"ETL job failed: {error_message}")
        update_job_status(JOB_ID, "FAILED", error_message=error_message)
        raise e

if __name__ == "__main__":
    main()
