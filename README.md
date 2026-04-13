---
title: Credit Card Anomaly Detection
emoji: 💳
colorFrom: blue
colorTo: purple
sdk: docker
app_port: 7860
---

# Documentation


Welcome to the Credit Card Anomaly Detection System documentation. This folder contains comprehensive guides to help you install, use, and understand the system.

## Documentation Files

### [Installation Guide](INSTALLATION_GUIDE.md)
Step-by-step instructions for setting up the system on your local machine.
- Prerequisites
- Installation steps
- Troubleshooting
- Next steps

### [Usage Guide](USAGE_GUIDE.md)
Complete guide on how to use the application.
- Uploading data
- Automatic training and prediction
- Viewing results
- Manual retraining
- Downloading reports
- Viewing analytics
- Common workflows

### [Technical Guide](TECHNICAL_GUIDE.md)
Technical documentation for developers and advanced users.
- System architecture
- Data flow
- Machine learning models
- Feature engineering
- API endpoints
- Configuration
- Performance optimization
- Extending the system

### [Data Format Guide](DATA_FORMAT_GUIDE.md)
Detailed guide on data format requirements.
- Supported file formats (CSV, Excel, JSON, Parquet)
- Required columns
- Optional columns
- Data quality requirements
- Sample datasets
- Best practices
- Troubleshooting

## Quick Start

### 1. Install the System
Follow the [Installation Guide](INSTALLATION_GUIDE.md) to set up the application on your machine.

### 2. Prepare Your Data
Refer to the [Data Format Guide](DATA_FORMAT_GUIDE.md) to understand the required data format and prepare your dataset.

### 3. Use the Application
Follow the [Usage Guide](USAGE_GUIDE.md) to upload your data and start detecting anomalies.

### 4. Understand the System
Read the [Technical Guide](TECHNICAL_GUIDE.md) to understand how the system works under the hood.

## System Overview

The Credit Card Anomaly Detection System is a full-stack machine learning web application that:
- Accepts transaction data in multiple formats (CSV, Excel, JSON, Parquet)
- Automatically preprocesses and engineers features
- Trains machine learning models (Isolation Forest, LOF)
- Detects anomalies in credit card transactions
- Provides explainability for each detected anomaly
- Visualizes data with interactive charts
- Allows manual retraining with different parameters

## Key Features

- **Multi-format Support**: CSV, Excel, JSON, Parquet
- **Auto-Training**: Automatically trains Isolation Forest on upload
- **Auto-Prediction**: Automatically predicts anomalies after training
- **Multiple Models**: Isolation Forest and Local Outlier Factor (LOF)
- **Explainability**: Detailed explanations for each anomaly
- **Interactive Visualizations**: Radar charts, time series, donut charts, and more
- **Premium UI**: Light theme with glassmorphism effects
- **Responsive Design**: Works on desktop and mobile

## Project Structure

```
credit-card-anomaly/
├── app.py                          # Flask application
├── requirements.txt                 # Python dependencies
├── README.md                       # Main project README
├── docs/                           # Documentation folder (this folder)
│   ├── README.md                   # This file
│   ├── INSTALLATION_GUIDE.md       # Installation instructions
│   ├── USAGE_GUIDE.md              # How to use the application
│   ├── TECHNICAL_GUIDE.md          # Technical documentation
│   └── DATA_FORMAT_GUIDE.md        # Data format requirements
├── static/
│   ├── css/
│   │   └── style.css              # Styling
│   ├── js/
│   │   ├── dashboard.js           # Dashboard logic
│   │   ├── upload.js              # Upload logic
│   │   └── analytics.js           # Analytics charts
├── templates/
│   ├── dashboard.html             # Dashboard page
│   ├── upload.html                # Upload page
│   └── analytics.html             # Analytics page
├── model/
│   ├── train.py                   # Model training
│   ├── predict.py                 # Prediction
│   └── explain.py                 # Explainability
├── utils/
│   ├── preprocessing.py           # Data preprocessing
│   └── feature_engineering.py     # Feature engineering
└── data/
    └── sample.csv                 # Sample dataset
```

## Getting Help

### Common Issues
- **Installation problems**: Check [Installation Guide](INSTALLATION_GUIDE.md) troubleshooting section
- **Data format issues**: Check [Data Format Guide](DATA_FORMAT_GUIDE.md) validation section
- **Usage questions**: Check [Usage Guide](USAGE_GUIDE.md) common workflows section
- **Technical issues**: Check [Technical Guide](TECHNICAL_GUIDE.md) troubleshooting section

### Contact
For questions or support, refer to the main project README.md file.

## About This System

This system was developed to help detect unusual or suspicious spending behavior in credit card transactions using unsupervised machine learning algorithms. It provides a user-friendly interface for uploading transaction data, training models, and viewing anomaly detection results.

The system uses:
- **Isolation Forest**: An efficient algorithm for anomaly detection
- **Local Outlier Factor (LOF)**: A density-based anomaly detection algorithm
- **Feature Engineering**: Time-based, frequency-based, and amount-based features
- **Explainability**: Clear explanations for why transactions were flagged as anomalies

## License

This project is licensed under the MIT License.

---

**Created by Sayed Mohd zayeem Khateeb**