import React, { useState, useEffect } from 'react';
import './App.css';

interface Job {
  jobId: string;
  status: string;
  inputFile?: string;
  outputFile?: string;
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
  recordsProcessed?: number;
  glueJobId?: string;
}

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://07e62pdi9b.execute-api.us-east-1.amazonaws.com/prod';

function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs`);
      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.name.endsWith('.parquet')) {
      setSelectedFile(file);
    } else {
      alert('Please select a .parquet file');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Create job and get upload URL
      const response = await fetch(`${API_BASE_URL}/api/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: selectedFile.name,
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Upload file to S3 using presigned URL
        const uploadResponse = await fetch(data.uploadUrl, {
          method: 'PUT',
          body: selectedFile,
          headers: {
            'Content-Type': 'application/octet-stream',
          },
        });

        if (uploadResponse.ok) {
          alert('File uploaded successfully! ETL job will start processing automatically.');
          setSelectedFile(null);
          fetchJobs();
        } else {
          alert('Failed to upload file');
        }
      } else {
        alert(data.error || 'Failed to create job');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleTriggerJob = async (jobId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/trigger`, {
        method: 'POST',
      });
      
      if (response.ok) {
        alert('ETL job triggered successfully!');
        fetchJobs();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to trigger job');
      }
    } catch (error) {
      console.error('Trigger error:', error);
      alert('Failed to trigger job');
    }
  };

  const handleDownload = async (jobId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}/download`);
      const data = await response.json();
      
      if (response.ok) {
        window.open(data.downloadUrl, '_blank');
      } else {
        alert(data.error || 'Download failed');
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#4CAF50';
      case 'RUNNING': return '#FF9800';
      case 'FAILED': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>ETL Pipeline Dashboard</h1>
        
        {/* File Upload Section */}
        <div className="upload-section">
          <h2>Upload Parquet File</h2>
          <div className="upload-container">
            <input
              type="file"
              accept=".parquet"
              onChange={handleFileSelect}
              disabled={uploading}
            />
            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
              className="upload-btn"
            >
              {uploading ? 'Uploading...' : 'Upload & Start ETL'}
            </button>
          </div>
          {selectedFile && (
            <p>Selected: {selectedFile.name}</p>
          )}
        </div>

        {/* Jobs List */}
        <div className="jobs-section">
          <h2>ETL Jobs</h2>
          <div className="jobs-grid">
            {jobs.map((job) => (
              <div key={job.jobId} className="job-card">
                <div className="job-header">
                  <span className="job-id">Job: {job.jobId.substring(0, 8)}...</span>
                  <span 
                    className="job-status"
                    style={{ color: getStatusColor(job.status) }}
                  >
                    {job.status}
                  </span>
                </div>
                <div className="job-details">
                  <p><strong>Input:</strong> {job.inputFile}</p>
                  <p><strong>Created:</strong> {new Date(job.createdAt).toLocaleString()}</p>
                  {job.recordsProcessed && (
                    <p><strong>Records:</strong> {job.recordsProcessed}</p>
                  )}
                  {job.errorMessage && (
                    <p className="error-message"><strong>Error:</strong> {job.errorMessage}</p>
                  )}
                </div>
                <div className="job-actions">
                  <button
                    onClick={() => setSelectedJob(job)}
                    className="details-btn"
                  >
                    Details
                  </button>
                  {job.status === 'PENDING' && (
                    <button
                      onClick={() => handleTriggerJob(job.jobId)}
                      className="trigger-btn"
                    >
                      Trigger ETL
                    </button>
                  )}
                  {job.status === 'COMPLETED' && job.outputFile && (
                    <button
                      onClick={() => handleDownload(job.jobId)}
                      className="download-btn"
                    >
                      Download JSON
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job Details Modal */}
        {selectedJob && (
          <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Job Details</h3>
              <div className="job-detail-item">
                <strong>Job ID:</strong> {selectedJob.jobId}
              </div>
              <div className="job-detail-item">
                <strong>Status:</strong> 
                <span style={{ color: getStatusColor(selectedJob.status) }}>
                  {selectedJob.status}
                </span>
              </div>
              <div className="job-detail-item">
                <strong>Input File:</strong> {selectedJob.inputFile}
              </div>
              {selectedJob.outputFile && (
                <div className="job-detail-item">
                  <strong>Output File:</strong> {selectedJob.outputFile}
                </div>
              )}
              {selectedJob.glueJobId && (
                <div className="job-detail-item">
                  <strong>Glue Job ID:</strong> {selectedJob.glueJobId}
                </div>
              )}
              <div className="job-detail-item">
                <strong>Created:</strong> {new Date(selectedJob.createdAt).toLocaleString()}
              </div>
              <div className="job-detail-item">
                <strong>Updated:</strong> {new Date(selectedJob.updatedAt).toLocaleString()}
              </div>
              {selectedJob.recordsProcessed && (
                <div className="job-detail-item">
                  <strong>Records Processed:</strong> {selectedJob.recordsProcessed}
                </div>
              )}
              {selectedJob.errorMessage && (
                <div className="job-detail-item">
                  <strong>Error:</strong> 
                  <div className="error-message">{selectedJob.errorMessage}</div>
                </div>
              )}
              <button onClick={() => setSelectedJob(null)} className="close-btn">
                Close
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
