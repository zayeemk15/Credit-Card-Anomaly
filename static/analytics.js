// Analytics Page JavaScript
let distributionChart = null;
let categoryChart = null;
let timeAnalysisChart = null;
let userStatsChart = null;
let scoreDistributionChart = null;
let featureImportanceChart = null;

// Initialize analytics page
document.addEventListener('DOMContentLoaded', function() {
    loadDistributionChart();
    loadCategoryChart();
    loadTimeAnalysisChart();
    loadUserStatsChart();
    loadScoreDistributionChart();
    loadFeatureImportanceChart();
    loadDetailedStats();
});

// Load distribution chart
function loadDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    
    distributionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['$0-$50', '$50-$100', '$100-$200', '$200-$500', '$500-$1000', '$1000+'],
            datasets: [{
                label: 'Transaction Count',
                data: [45, 30, 15, 7, 2, 1],
                backgroundColor: 'rgba(139, 92, 246, 0.6)',
                borderColor: 'rgba(139, 92, 246, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                },
                y: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: { color: '#1a1a2e' }
                }
            }
        }
    });
}

// Load category chart
function loadCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Grocery', 'Restaurant', 'Electronics', 'Clothing', 'Gas Station', 'Other'],
            datasets: [{
                data: [25, 20, 15, 15, 10, 15],
                backgroundColor: [
                    '#667eea',
                    '#f5576c',
                    '#00f2fe',
                    '#43e97b',
                    '#fa709a',
                    '#a8edea'
                ],
                borderColor: '#ffffff',
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: { 
                        color: '#1a1a2e',
                        font: {
                            size: 13,
                            weight: '600'
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                }
            }
        }
    });
}

// Load time analysis chart
function loadTimeAnalysisChart() {
    const ctx = document.getElementById('timeAnalysisChart').getContext('2d');
    
    timeAnalysisChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['0-4', '4-8', '8-12', '12-16', '16-20', '20-24'],
            datasets: [{
                label: 'Transactions',
                data: [5, 8, 25, 30, 20, 12],
                borderColor: 'rgba(6, 182, 212, 1)',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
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
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                },
                y: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: { color: '#1a1a2e' }
                }
            }
        }
    });
}

// Load user stats chart
function loadUserStatsChart() {
    const ctx = document.getElementById('userStatsChart').getContext('2d');
    
    userStatsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['USER001', 'USER002', 'USER003', 'USER004', 'USER005'],
            datasets: [{
                label: 'Transactions',
                data: [15, 12, 18, 10, 14],
                backgroundColor: 'rgba(236, 72, 153, 0.6)',
                borderColor: 'rgba(236, 72, 153, 1)',
                borderWidth: 2
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                },
                y: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: { color: '#1a1a2e' }
                }
            }
        }
    });
}

// Load score distribution chart
function loadScoreDistributionChart() {
    const ctx = document.getElementById('scoreDistributionChart').getContext('2d');
    
    scoreDistributionChart = new Chart(ctx, {
        type: 'histogram',
        data: {
            datasets: [{
                label: 'Anomaly Scores',
                data: Array.from({length: 50}, () => Math.random() * 2 - 1),
                backgroundColor: 'rgba(239, 68, 68, 0.6)',
                borderColor: 'rgba(239, 68, 68, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                },
                y: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    labels: { color: '#1a1a2e' }
                }
            }
        }
    });
}

// Load feature importance chart
function loadFeatureImportanceChart() {
    const ctx = document.getElementById('featureImportanceChart').getContext('2d');
    
    featureImportanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Amount', 'Time', 'Frequency', 'Category'],
            datasets: [{
                label: 'Importance',
                data: [0.4, 0.25, 0.2, 0.15],
                backgroundColor: [
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(6, 182, 212, 0.8)',
                    'rgba(236, 72, 153, 0.8)'
                ],
                borderWidth: 0
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
                },
                y: {
                    ticks: { color: '#2d2d4a' },
                    grid: { color: 'rgba(102, 126, 234, 0.15)' }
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

// Load detailed statistics
function loadDetailedStats() {
    document.getElementById('total-volume').textContent = '$12,450';
    document.getElementById('avg-transaction').textContent = '$249';
    document.getElementById('peak-hour').textContent = '14:00';
    document.getElementById('unique-users').textContent = '5';
}

// Refresh functions
function refreshDistribution() {
    loadDistributionChart();
}

function refreshCategoryChart() {
    loadCategoryChart();
}

function refreshTimeAnalysis() {
    loadTimeAnalysisChart();
}

function refreshUserStats() {
    loadUserStatsChart();
}

function refreshScoreDistribution() {
    loadScoreDistributionChart();
}

function refreshFeatureImportance() {
    loadFeatureImportanceChart();
}

// Apply filters
function applyFilters() {
    alert('Filters applied! (This would update the charts with filtered data)');
}

// Toggle theme
function toggleTheme() {
    alert('Theme toggle coming soon!');
}
