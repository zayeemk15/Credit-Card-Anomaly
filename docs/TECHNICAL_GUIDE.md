# Technical Guide

## System Architecture

### Backend (Flask)
- **app.py** - Main Flask application with REST API endpoints
- **Data Processing** - Preprocessing and feature engineering pipelines
- **ML Models** - Isolation Forest and Local Outlier Factor
- **Model Storage** - Serialized models using Joblib

### Frontend (HTML/CSS/JavaScript)
- **Dashboard** - Main interface for anomaly detection
- **Upload Page** - File upload interface
- **Analytics Page** - Data visualization
- **Chart.js** - Interactive charts and visualizations

---

## Data Flow

### 1. Data Upload
```
User uploads file → Flask receives file → Save to data/ directory → Preprocess data
```

### 2. Data Preprocessing
```
Raw data → Handle missing values → Normalize per user → Encode categories → Scale features
```

### 3. Feature Engineering
```
Preprocessed data → Extract time features → Calculate frequency features → Add amount ratios → Create category features
```

### 4. Model Training
```
Engineered features → Train Isolation Forest/LOF → Save model → Store predictions
```

### 5. Anomaly Detection
```
New data → Load model → Predict anomalies → Calculate scores → Generate explanations
```

---

## Machine Learning Models

### Isolation Forest
- **Type**: Unsupervised anomaly detection
- **Algorithm**: Randomly selects features and split values to isolate anomalies
- **Advantages**: 
  - Efficient for high-dimensional data
  - Works well with small training sets
  - No need for labeled data
- **Parameters**:
  - `n_estimators` (default: 100) - Number of trees
  - `contamination` (default: 0.1) - Expected proportion of outliers
  - `max_samples` - Number of samples to train each tree

### Local Outlier Factor (LOF)
- **Type**: Density-based anomaly detection
- **Algorithm**: Measures local deviation of density compared to neighbors
- **Advantages**:
  - Good for detecting local anomalies
  - Handles varying density clusters
  - Works well with small datasets
- **Parameters**:
  - `n_neighbors` (default: 20) - Number of neighbors to consider
  - `contamination` (default: 0.1) - Expected proportion of outliers
  - `algorithm` - Distance metric (auto, ball_tree, kd_tree, brute)

---

## Feature Engineering

### Time-Based Features
- **Hour of Day** - Extract hour from timestamp (0-23)
- **Day of Week** - Extract day (0-6, Monday=0)
- **Weekend Flag** - 1 if weekend, 0 otherwise
- **Night Transaction** - 1 if transaction between 10 PM - 6 AM

### Frequency Features
- **Time Since Last Transaction** - Hours since user's last transaction
- **Rolling Transaction Count** - Number of transactions in last 24 hours
- **Transaction Frequency** - Average transactions per day for user

### Amount Features
- **Amount Ratio to Mean** - Transaction amount / user's average amount
- **Amount Ratio to Median** - Transaction amount / user's median amount
- **Z-Score** - Standardized deviation from user's mean
- **Amount Percentile** - Percentile rank within user's transactions

### Category Features
- **Category Entropy** - Diversity of merchant categories for user
- **Category Count** - Number of unique categories for user
- **Category Frequency** - How often user visits this category

### Time Variance Features
- **Hour Variance** - Standard deviation of transaction hours for user
- **Common Hour Distance** - Distance from user's most common transaction hour

---

## Data Preprocessing

### Missing Value Handling
- **Numeric columns**: Fill with median value
- **Categorical columns**: Fill with mode value
- **Timestamp columns**: Fill with forward fill or interpolate

### Normalization
- **Per-user normalization**: Normalize amounts based on user's historical data
- **Standard scaling**: Apply StandardScaler to all numeric features
- **Categorical encoding**: Label encoding for merchant categories

### Auto-Generated Columns
If your data is missing essential columns, the system will:
- Generate unique **Transaction IDs** if missing
- Assign default **User IDs** if missing
- Use current timestamp if **Timestamp** is missing
- Use "Unknown" for missing **Merchant Category**
- Use "Unknown" for missing **Location**

---

## Anomaly Scoring

### Isolation Forest Score
- **Range**: -1 to 1
- **Interpretation**:
  - Close to -1: Normal
  - Close to 1: Anomalous
- **Decision boundary**: Based on contamination parameter

### LOF Score
- **Range**: Negative to positive
- **Interpretation**:
  - Negative or low: Normal
  - High positive: Anomalous
- **Decision boundary**: Based on contamination parameter

### Contamination Parameter
- **Definition**: Expected proportion of outliers in the dataset
- **Range**: 0.01 to 0.5
- **Guidelines**:
  - 0.01-0.05: Very strict detection (fewer anomalies)
  - 0.1: Default (balanced detection)
  - 0.2-0.5: Lenient detection (more anomalies)

---

## Explainability

### Anomaly Explanations
For each detected anomaly, the system provides:

1. **Amount Deviation**
   - Comparison to user's average transaction amount
   - Z-score indicating how unusual the amount is
   - Threshold: 3x user average triggers explanation

2. **Time Anomaly**
   - Unusual transaction time detection
   - Distance from user's common transaction hour
   - Threshold: 6 hours from common hour triggers explanation

3. **Rare Category**
   - Identification of rarely visited merchant categories
   - Category frequency for the user
   - Threshold: Categories visited < 5% of time trigger explanation

4. **Feature Importance**
   - Which features contributed most to the anomaly score
   - Relative importance scores
   - Helps understand why the transaction was flagged

---

## API Endpoints

### Data Management
- **POST /api/upload**
  - Upload transaction data file
  - Supports: CSV, Excel, JSON, Parquet
  - Returns: Success status, row count, column count

- **GET /api/statistics**
  - Get overall statistics
  - Returns: Total transactions, anomalies, unique users

### Model Operations
- **POST /api/train**
  - Train anomaly detection model
  - Parameters: model_type, contamination
  - Returns: Training status, model info

- **POST /api/predict**
  - Predict anomalies on data
  - Returns: Anomaly scores, predictions

- **GET /api/model-info**
  - Get current model information
  - Returns: Model type, parameters, training status

### Anomaly Analysis
- **GET /api/anomalies**
  - Get detected anomalies
  - Parameters: user_id, category (optional filters)
  - Returns: List of anomalies with details

- **POST /api/explain**
  - Get explanation for specific transaction
  - Parameters: transaction_id
  - Returns: Detailed explanation of why flagged

- **GET /api/download-report**
  - Download anomaly report as CSV
  - Returns: CSV file with all anomalies

### Visualization Data
- **GET /api/radar-data**
  - Get radar chart data for user behavior
  - Parameters: user_id (optional)
  - Returns: Feature values for radar chart

- **GET /api/time-series**
  - Get time series data for transactions
  - Parameters: date_range (optional)
  - Returns: Transaction data over time

---

## Configuration

### Model Configuration
Edit in `model/train.py`:
```python
# Isolation Forest parameters
n_estimators = 100
max_samples = 'auto'
contamination = 0.1

# LOF parameters
n_neighbors = 20
algorithm = 'auto'
contamination = 0.1
```

### Feature Thresholds
Edit in `model/explain.py`:
```python
# Explanation thresholds
amount_ratio_threshold = 3.0  # 3x user average
z_score_threshold = 2.5       # 2.5 standard deviations
hour_distance_threshold = 6   # 6 hours from common hour
```

### Server Configuration
Edit in `app.py`:
```python
# Upload settings
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB
UPLOAD_FOLDER = 'data'

# Server settings
host = '0.0.0.0'
port = 7860
debug = False
```

---

## Performance Optimization

### For Large Datasets
- Increase `max_samples` in Isolation Forest
- Use LOF with `algorithm='kd_tree'` for faster neighbor search
- Enable pagination in anomalies table
- Implement batch processing for predictions

### For Real-time Detection
- Pre-train models on historical data
- Use streaming data processing
- Implement model caching
- Use async processing for predictions

---

## Security Considerations

### File Upload Security
- File size limit: 16MB
- File type validation
- Sanitize file names
- Store in secure directory

### Data Privacy
- No data is sent to external servers
- All processing happens locally
- Models are stored locally
- No data collection or tracking

---

## Troubleshooting Technical Issues

### Model Training Fails
- Check if data has sufficient samples (min 100 recommended)
- Ensure all numeric columns are properly scaled
- Verify categorical encoding is working
- Check for NaN values in data

### Prediction Errors
- Ensure model is trained before prediction
- Check if features match training data
- Verify data preprocessing is consistent
- Check model file exists and is not corrupted

### Memory Issues
- Reduce dataset size or use sampling
- Increase system memory
- Use batch processing
- Clear cached data

---

## Extending the System

### Adding New Features
1. Add feature extraction in `utils/feature_engineering.py`
2. Update feature list in `model/train.py`
3. Retrain models with new features
4. Update explainability if needed

### Adding New Models
1. Implement model class in `model/train.py`
2. Add model type to API endpoints
3. Update frontend model selection
4. Add model-specific parameters

### Adding New Visualizations
1. Add new chart in `templates/analytics.html`
2. Implement data fetching in `app.py`
3. Create chart rendering in `static/js/analytics.js`
4. Add styling in `static/css/style.css`

---

## Best Practices

### Data Preparation
- Clean data before upload
- Handle missing values appropriately
- Use consistent date/time formats
- Remove obvious outliers before training

### Model Selection
- Start with Isolation Forest (default)
- Try LOF for density-based patterns
- Compare results
- Choose based on your use case

### Parameter Tuning
- Start with default parameters
- Adjust contamination based on expected anomaly rate
- Use cross-validation if labeled data available
- Monitor false positive/negative rates

---

## Dependencies

### Python Packages
- Flask 3.0.0
- Flask-CORS 4.0.0
- Pandas 2.1.4
- NumPy 1.26.2
- Scikit-learn 1.4.0
- Joblib 1.3.2
- OpenPyXL 3.1.2
- PyArrow 14.0.1

### JavaScript Libraries
- Chart.js 4.4.0
- Chart.js Plugin Annotation 3.0.1

---

## Version History

### Version 1.0
- Initial release
- Isolation Forest and LOF models
- Premium UI with light theme
- Auto-training and prediction
- Multi-format file support
- Explainability features
