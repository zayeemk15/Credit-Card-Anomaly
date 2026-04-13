# Credit Card Spend Anomaly Detection System

A premium, production-grade full-stack machine learning web application for detecting unusual or suspicious spending behavior in credit card transactions using unsupervised learning algorithms.

![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green.svg)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-1.4.0-orange.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 🌟 Features

### Core Functionality
- **CSV Data Upload**: Accept transaction data with Transaction ID, User ID, Amount, Timestamp, Merchant Category, and Location
- **Data Preprocessing**: Normalize spending per user, handle missing values, and apply StandardScaler
- **Feature Engineering**: Transaction frequency, average transaction amount, time-based features (hour, weekday)
- **ML Models**: Isolation Forest and Local Outlier Factor (LOF) with model selection toggle
- **Anomaly Detection**: Label transactions as Normal or Anomalous with anomaly scores
- **Explainability**: Clear explanations for each anomaly including amount deviation, unusual time, and rare merchant category

### Premium UI/UX
- **Dark Theme**: Modern fintech dashboard with dark background (#0B0F1A)
- **Neon Gradients**: Purple, blue, and cyan color scheme with smooth animations
- **Interactive Charts**: Radar chart for user behavior, time series for transaction timeline
- **Real-time Updates**: Dynamic KPI cards and anomaly table with filters
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Advanced Features
- Real-time anomaly simulation
- Download anomaly report as CSV
- Model comparison (Isolation Forest vs LOF)
- Confidence score visualization
- Interactive tooltips
- Smooth loading animations

## 🏗️ Project Structure

```
credit-card-anomaly/
│
├── app.py                          # Flask application entry point
├── requirements.txt                 # Python dependencies
├── runtime.txt                     # Python version for deployment
├── README.md                       # Project documentation
│
├── static/
│   ├── css/
│   │   └── style.css              # Premium dark-themed styling
│   ├── js/
│   │   ├── dashboard.js           # Dashboard interactivity
│   │   ├── upload.js              # File upload functionality
│   │   └── analytics.js           # Analytics charts
│   └── assets/                    # Static assets
│
├── templates/
│   ├── dashboard.html             # Main dashboard page
│   ├── upload.html                # Data upload page
│   └── analytics.html             # Analytics page
│
├── model/
│   ├── train.py                   # ML model training
│   ├── predict.py                 # Anomaly prediction
│   └── explain.py                 # Explainability module
│
├── data/
│   └── sample.csv                 # Sample transaction dataset
│
└── utils/
    ├── preprocessing.py           # Data preprocessing
    └── feature_engineering.py     # Feature engineering
```

## 🚀 Tech Stack

### Backend
- **Flask 3.0.0**: Web framework for REST API endpoints
- **Scikit-learn 1.4.0**: Machine learning library
- **Pandas 2.1.4**: Data manipulation and analysis
- **NumPy 1.26.2**: Numerical computing
- **Joblib 1.3.2**: Model serialization

### Frontend
- **HTML5**: Structure
- **CSS3**: Styling with neon gradients and animations
- **JavaScript (ES6+)**: Interactivity
- **Chart.js**: Data visualization
- **Chart.js Plugin Annotation**: Chart annotations

### ML Models
- **Isolation Forest**: Unsupervised anomaly detection
- **Local Outlier Factor (LOF)**: Density-based anomaly detection

## 📊 ML Approach

### Data Preprocessing
1. **Missing Value Handling**: Fill numeric values with median, categorical with mode
2. **User Normalization**: Normalize spending amounts per user baseline
3. **Categorical Encoding**: Label encoding for merchant categories
4. **Feature Scaling**: StandardScaler for numerical features

### Feature Engineering
- **Time Features**: Hour, day of week, weekend indicator, night transaction flag
- **Frequency Features**: Time since last transaction, rolling transaction count
- **Amount Features**: Ratio to user mean/median, Z-score deviation
- **Category Features**: Category entropy, diversity metrics
- **Time Variance**: Hour variance, distance from common transaction hour

### Anomaly Detection
- **Isolation Forest**: Isolates anomalies by randomly selecting features and split values
- **LOF**: Measures local deviation of density compared to neighbors
- **Contamination Parameter**: Controls expected proportion of outliers (default: 0.1)

### Explainability
For each anomaly, the system provides:
- Transaction amount deviation from user average
- Unusual transaction time detection
- Rare merchant category identification
- Feature importance scores
- Confidence levels

## 🛠️ Installation

### Prerequisites
- Python 3.10 or higher
- pip package manager

### Local Setup

1. **Clone the repository**
```bash
cd C:\Users\ZAEEM\CascadeProjects\credit-card-anomaly
```

2. **Install dependencies**
```bash
pip install -r requirements.txt
```

3. **Run the application**
```bash
python app.py
```

4. **Access the application**
Open your browser and navigate to: `http://localhost:7860`

## 📖 Usage Guide

For detailed step-by-step instructions, please refer to the [Documentation](docs/README.md) folder which includes:
- [Installation Guide](docs/INSTALLATION_GUIDE.md) - Setup instructions
- [Usage Guide](docs/USAGE_GUIDE.md) - How to use the application
- [Technical Guide](docs/TECHNICAL_GUIDE.md) - Technical documentation
- [Data Format Guide](docs/DATA_FORMAT_GUIDE.md) - Data format requirements

### 1. Upload Data
- Navigate to the **Upload Data** page
- Drag and drop your CSV file or click to browse
- Supported format: CSV with columns: Transaction ID, User ID, Amount, Timestamp, Merchant Category, Location
- Maximum file size: 16MB

### 2. Train Model
- On the Dashboard, select model type (Isolation Forest or LOF)
- Adjust contamination parameter (0.01 - 0.5)
- Click **Train Model** to train on your data

### 3. Detect Anomalies
- Click **Predict Anomalies** to run anomaly detection
- View results in the anomalies table
- Filter by User ID or Merchant Category
- Download anomaly report as CSV

### 4. View Analytics
- Navigate to the **Analytics** page
- Explore transaction distribution by amount
- View category breakdown
- Analyze transaction time patterns
- Compare user statistics

## 🎯 API Endpoints

### Data Management
- `POST /api/upload` - Upload CSV file
- `GET /api/statistics` - Get overall statistics

### Model Operations
- `POST /api/train` - Train anomaly detection model
- `POST /api/predict` - Predict anomalies on data
- `GET /api/model-info` - Get model information

### Anomaly Analysis
- `GET /api/anomalies` - Get detected anomalies
- `POST /api/explain` - Get explanation for specific transaction
- `GET /api/download-report` - Download anomaly report as CSV

### Visualization Data
- `GET /api/radar-data` - Get radar chart data
- `GET /api/time-series` - Get time series data

## 🌐 Deployment

### Hugging Face Spaces

1. **Create a new Space**
   - Go to [huggingface.co/spaces](https://huggingface.co/spaces)
   - Click "Create new Space"
   - Choose "Flask" as SDK
   - Set visibility to Public or Private

2. **Upload files**
   - Upload all project files to the Space repository
   - Ensure `app.py` is in the root directory
   - Include `requirements.txt` and `runtime.txt`

3. **Automatic deployment**
   - Hugging Face will automatically build and deploy
   - Access your app at: `https://huggingface.co/spaces/your-username/your-space-name`

### Docker Deployment (Optional)

```dockerfile
FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 7860

CMD ["python", "app.py"]
```

Build and run:
```bash
docker build -t anomaly-detection .
docker run -p 7860:7860 anomaly-detection
```

## 📊 Sample Dataset

The project includes a sample dataset (`data/sample.csv`) with 50 transactions across 5 users. The dataset includes:

- Transaction IDs (TX001 - TX050)
- User IDs (USER001 - USER005)
- Transaction amounts ranging from $32.50 to $8,900.00
- Timestamps across multiple days
- Merchant categories: Grocery, Restaurant, Electronics, Clothing, Gas Station, etc.
- Locations: New York, Los Angeles, Chicago, Houston, Phoenix

For larger datasets, you can use:
- [Credit Card Fraud Detection](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) - Kaggle
- [PaySim](https://www.kaggle.com/datasets/ealaxi/paysim1) - Kaggle
- [Fraud Detection](https://www.kaggle.com/datasets/kartik2112/fraud-detection) - Kaggle

## 🔧 Configuration

### Model Parameters
- **Model Type**: Choose between `isolation_forest` or `lof`
- **Contamination**: Expected proportion of outliers (0.01 - 0.5)
- **N Estimators**: Number of trees in Isolation Forest (default: 100)
- **N Neighbors**: Number of neighbors for LOF (default: 20)

### Feature Thresholds (in `model/explain.py`)
- `amount_ratio`: 3.0x user average triggers explanation
- `z_score`: 2.5 standard deviations triggers explanation
- `hour_distance`: 6 hours from common hour triggers explanation
- `time_since_last`: 48 hours since last transaction triggers explanation

## 🎨 Customization

### Color Scheme
Modify CSS variables in `static/css/style.css`:
```css
:root {
    --bg-primary: #0B0F1A;
    --accent-purple: #8B5CF6;
    --accent-blue: #3B82F6;
    --accent-cyan: #06B6D4;
    /* ... */
}
```

### Add New Features
1. Add feature extraction in `utils/feature_engineering.py`
2. Update feature list in `model/train.py`
3. Re-train models to include new features

## 🐛 Troubleshooting

### Common Issues

**Issue**: Module import errors
- **Solution**: Ensure all dependencies are installed: `pip install -r requirements.txt`

**Issue**: Model not loading
- **Solution**: Train the model first using the "Train Model" button

**Issue**: File upload fails
- **Solution**: Ensure CSV file has required columns and is under 16MB

**Issue**: Charts not displaying
- **Solution**: Check browser console for errors, ensure Chart.js CDN is accessible

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Scikit-learn documentation for ML algorithms
- Chart.js for beautiful visualizations
- Flask framework for web development
- Kaggle datasets for sample data

## 📧 Contact

For questions or support, please open an issue on the repository.

---

**Built with ❤️ using Flask, Scikit-learn, and modern web technologies**
