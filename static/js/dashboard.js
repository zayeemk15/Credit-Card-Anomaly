// Dashboard JavaScript
let radarChart = null;
let timeSeriesChart = null;
let anomaliesData = [];

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadStatistics();
    loadRadarData();
    loadTimeSeries();
    loadAnomalies();
    setupContaminationSlider();
});

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch('/api/statistics');
        const data = await response.json();
        
        if (data.success) {
            const stats = data.statistics;
            document.getElementById('total-transactions').textContent = stats.total_transactions || 0;
            document.getElementById('anomalies-detected').textContent = stats.anomalies_detected || 0;
            document.getElementById('detection-rate').textContent = (stats.detection_rate || 0).toFixed(1) + '%';
            document.getElementById('average-spend').textContent = '$' + (stats.average_amount || 0).toFixed(2);
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load radar chart data
async function loadRadarData() {
    try {
        const response = await fetch('/api/radar-data');
        const data = await response.json();
        
        if (data.success && data.radar_data) {
            createRadarChart(data.radar_data);
        }
    } catch (error) {
        console.error('Error loading radar data:', error);
        createEmptyRadarChart();
    }
}

// Create radar chart
function createRadarChart(radarData) {
    const ctx = document.getElementById('radarChart').getContext('2d');
    
    if (radarChart) {
        radarChart.destroy();
    }
    
    radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: radarData.labels,
            datasets: [{
                label: 'User Behavior',
                data: radarData.values,
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 2,
                pointBackgroundColor: 'rgba(139, 92, 246, 1)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgba(139, 92, 246, 1)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        color: '#2d2d4a',
                        backdropColor: 'transparent'
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.2)'
                    },
                    angleLines: {
                        color: 'rgba(102, 126, 234, 0.2)'
                    },
                    pointLabels: {
                        color: '#1a1a2e',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Create empty radar chart
function createEmptyRadarChart() {
    const ctx = document.getElementById('radarChart').getContext('2d');
    
    radarChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Amount', 'Frequency', 'Time Variance', 'Category Diversity'],
            datasets: [{
                label: 'User Behavior',
                data: [50, 50, 50, 50],
                backgroundColor: 'rgba(139, 92, 246, 0.2)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 20,
                        color: '#2d2d4a',
                        backdropColor: 'transparent'
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.2)'
                    },
                    angleLines: {
                        color: 'rgba(102, 126, 234, 0.2)'
                    },
                    pointLabels: {
                        color: '#1a1a2e',
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Load time series data
async function loadTimeSeries() {
    try {
        const response = await fetch('/api/time-series');
        const data = await response.json();
        
        if (data.success) {
            createTimeSeriesChart(data.time_series, data.anomalies);
        }
    } catch (error) {
        console.error('Error loading time series:', error);
        createEmptyTimeSeriesChart();
    }
}

// Create time series chart
function createTimeSeriesChart(timeSeries, anomalies) {
    const ctx = document.getElementById('timeSeriesChart').getContext('2d');
    
    if (timeSeriesChart) {
        timeSeriesChart.destroy();
    }
    
    const labels = timeSeries.map(d => d.date);
    const amounts = timeSeries.map(d => d.total_amount);
    
    // Create anomaly points
    const anomalyPoints = anomalies.map(a => ({
        x: a.date,
        y: a.amount
    }));
    
    timeSeriesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Amount',
                data: amounts,
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }, {
                label: 'Anomalies',
                data: anomalyPoints,
                type: 'scatter',
                backgroundColor: 'rgba(239, 68, 68, 1)',
                borderColor: 'rgba(239, 68, 68, 1)',
                pointRadius: 8,
                pointHoverRadius: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: {
                        color: '#2d2d4a',
                        maxTicksLimit: 10
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.15)'
                    }
                },
                y: {
                    ticks: {
                        color: '#2d2d4a',
                        callback: function(value) {
                            return '$' + value;
                        }
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.15)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#1a1a2e'
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            }
        }
    });
}

// Create empty time series chart
function createEmptyTimeSeriesChart() {
    const ctx = document.getElementById('timeSeriesChart').getContext('2d');
    
    timeSeriesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'],
            datasets: [{
                label: 'Total Amount',
                data: [1000, 1500, 1200, 1800, 1400],
                borderColor: 'rgba(59, 130, 246, 1)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: {
                        color: '#2d2d4a'
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.15)'
                    }
                },
                y: {
                    ticks: {
                        color: '#2d2d4a',
                        callback: function(value) {
                            return '$' + value;
                        }
                    },
                    grid: {
                        color: 'rgba(102, 126, 234, 0.15)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: '#1a1a2e'
                    }
                }
            }
        }
    });
}

// Load anomalies
async function loadAnomalies() {
    try {
        const response = await fetch('/api/anomalies');
        const data = await response.json();
        
        if (data.success) {
            anomaliesData = data.anomalies;
            updateAnomaliesTable(anomaliesData);
            updateFilters(anomaliesData);
        }
    } catch (error) {
        console.error('Error loading anomalies:', error);
    }
}

// Update anomalies table
function updateAnomaliesTable(anomalies) {
    const tbody = document.getElementById('anomalies-table-body');
    
    if (anomalies.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No anomalies detected yet</td></tr>';
        return;
    }
    
    tbody.innerHTML = anomalies.map(anomaly => `
        <tr>
            <td>${anomaly.transaction_id}</td>
            <td>$${anomaly.amount.toFixed(2)}</td>
            <td>${anomaly.anomaly_score.toFixed(3)}</td>
            <td><span class="status-badge anomalous">Anomalous</span></td>
            <td>${anomaly.explanation}</td>
        </tr>
    `).join('');
}

// Update filters
function updateFilters(anomalies) {
    const userFilter = document.getElementById('user-filter');
    const categoryFilter = document.getElementById('category-filter');
    
    // Get unique users
    const users = [...new Set(anomalies.map(a => a.user_id))];
    userFilter.innerHTML = '<option value="">All Users</option>' + 
        users.map(user => `<option value="${user}">${user}</option>`).join('');
    
    // Get unique categories
    const categories = [...new Set(anomalies.map(a => a.merchant_category))];
    categoryFilter.innerHTML = '<option value="">All Categories</option>' + 
        categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}

// Filter anomalies
function filterAnomalies() {
    const userFilter = document.getElementById('user-filter').value;
    const categoryFilter = document.getElementById('category-filter').value;
    
    let filtered = anomaliesData;
    
    if (userFilter) {
        filtered = filtered.filter(a => a.user_id === userFilter);
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(a => a.merchant_category === categoryFilter);
    }
    
    updateAnomaliesTable(filtered);
}

// Setup contamination slider
function setupContaminationSlider() {
    const slider = document.getElementById('contamination');
    const valueDisplay = document.getElementById('contamination-value');
    
    slider.addEventListener('input', function() {
        valueDisplay.textContent = this.value;
    });
}

// Train model
async function trainModel() {
    const modelType = document.getElementById('model-type').value;
    const contamination = parseFloat(document.getElementById('contamination').value);
    
    try {
        const response = await fetch('/api/train', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model_type: modelType,
                contamination: contamination
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Model trained successfully!');
            loadStatistics();
        } else {
            alert('Error training model: ' + data.error);
        }
    } catch (error) {
        alert('Error training model: ' + error.message);
    }
}

// Predict anomalies
async function predictAnomalies() {
    try {
        const response = await fetch('/api/predict', {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Predictions completed! ' + data.anomalies_count + ' anomalies detected.');
            loadStatistics();
            loadAnomalies();
            loadTimeSeries();
        } else {
            alert('Error predicting anomalies: ' + data.error);
        }
    } catch (error) {
        alert('Error predicting anomalies: ' + error.message);
    }
}

// Download report
function downloadReport() {
    window.location.href = '/api/download-report';
}

// Refresh functions
function refreshRadarChart() {
    loadRadarData();
}

function refreshTimeSeries() {
    loadTimeSeries();
}

// Show anomalies
function showAnomalies() {
    window.location.href = '/';
    setTimeout(() => {
        document.querySelector('.anomalies-section').scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Toggle theme
function toggleTheme() {
    // Theme toggle placeholder
    alert('Theme toggle coming soon!');
}
