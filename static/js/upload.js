// Upload Page JavaScript
let selectedFile = null;

// Initialize upload page
document.addEventListener('DOMContentLoaded', function() {
    setupDragAndDrop();
    setupFileInput();
});

// Setup drag and drop
function setupDragAndDrop() {
    const uploadArea = document.getElementById('upload-area');
    
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, preventDefaults, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    ['dragenter', 'dragover'].forEach(eventName => {
        uploadArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        uploadArea.addEventListener(eventName, unhighlight, false);
    });
    
    function highlight(e) {
        uploadArea.style.borderColor = 'rgba(139, 92, 246, 1)';
        uploadArea.style.backgroundColor = 'rgba(139, 92, 246, 0.05)';
    }
    
    function unhighlight(e) {
        uploadArea.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        uploadArea.style.backgroundColor = 'transparent';
    }
    
    uploadArea.addEventListener('drop', handleDrop, false);
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            handleFiles(files[0]);
        }
    }
}

// Setup file input
function setupFileInput() {
    const fileInput = document.getElementById('file-input');
    
    fileInput.addEventListener('change', function(e) {
        if (this.files.length > 0) {
            handleFiles(this.files[0]);
        }
    });
}

// Handle selected file
function handleFiles(file) {
    const allowedExtensions = ['.csv', '.xlsx', '.xls', '.json', '.parquet'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedExtensions.includes(fileExt)) {
        alert('Please select a valid file format (CSV, Excel, JSON, or Parquet).');
        return;
    }
    
    selectedFile = file;
    
    // Show file info
    document.getElementById('upload-area').style.display = 'none';
    document.getElementById('upload-info').style.display = 'flex';
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatFileSize(file.size);
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Remove selected file
function removeFile() {
    selectedFile = null;
    document.getElementById('upload-area').style.display = 'block';
    document.getElementById('upload-info').style.display = 'none';
    document.getElementById('file-input').value = '';
}

// Upload file
async function uploadFile() {
    if (!selectedFile) {
        alert('Please select a file first.');
        return;
    }
    
    const formData = new FormData();
    formData.append('file', selectedFile);
    
    // Show progress
    document.getElementById('upload-info').style.display = 'none';
    document.getElementById('upload-progress').style.display = 'block';
    
    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        // Hide progress
        document.getElementById('upload-progress').style.display = 'none';
        
        if (data.success) {
            // Show success
            document.getElementById('upload-success').style.display = 'block';
            document.getElementById('rows-count').textContent = data.rows;
            document.getElementById('columns-count').textContent = data.columns;
            
            // Show auto-training status
            if (data.auto_trained) {
                const successMessage = document.getElementById('upload-success').querySelector('h3');
                successMessage.textContent = 'Upload & Training Complete!';
                
                // Add anomalies detected info
                if (data.anomalies_detected !== undefined) {
                    const statsContainer = document.querySelector('.success-stats');
                    const anomaliesStat = document.createElement('div');
                    anomaliesStat.className = 'stat-item';
                    anomaliesStat.innerHTML = `
                        <div class="stat-value" style="color: #EF4444;">${data.anomalies_detected}</div>
                        <div class="stat-label">Anomalies Detected</div>
                    `;
                    statsContainer.appendChild(anomaliesStat);
                }
                
                // Add model info
                if (data.model_type) {
                    const modelInfo = document.createElement('p');
                    modelInfo.style.fontSize = '14px';
                    modelInfo.style.color = '#4a4a6a';
                    modelInfo.style.marginTop = '15px';
                    modelInfo.textContent = `Model: ${data.model_type.replace('_', ' ').toUpperCase()} | Contamination: ${data.contamination}`;
                    document.getElementById('upload-success').appendChild(modelInfo);
                }
                
                // Add note about retraining
                const retrainNote = document.createElement('p');
                retrainNote.style.fontSize = '12px';
                retrainNote.style.color = '#4a4a6a';
                retrainNote.style.marginTop = '10px';
                retrainNote.textContent = 'You can change the model type and retrain from the dashboard.';
                document.getElementById('upload-success').appendChild(retrainNote);
            }
        } else {
            alert('Error uploading file: ' + data.error);
            // Show upload area again
            document.getElementById('upload-area').style.display = 'block';
        }
    } catch (error) {
        document.getElementById('upload-progress').style.display = 'none';
        alert('Error uploading file: ' + error.message);
        document.getElementById('upload-area').style.display = 'block';
    }
}

// Toggle theme
function toggleTheme() {
    alert('Theme toggle coming soon!');
}

// Go to dashboard
function goToDashboard() {
    window.location.href = '/';
}
