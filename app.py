from flask import Flask, render_template, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
import json
from datetime import datetime
import io
import logging

# Configure logging
logging.basicConfig(level=logging.ERROR)
logger = logging.getLogger(__name__)

# Import custom modules
from utils.preprocessing import DataPreprocessor
from utils.feature_engineering import FeatureEngineer
from model.train import AnomalyDetectorTrainer
from model.predict import AnomalyPredictor
from model.explain import AnomalyExplainer

app = Flask(__name__)
CORS(app)

# Global variables
app.config['UPLOAD_FOLDER'] = 'data'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Initialize components
preprocessor = DataPreprocessor()
feature_engineer = FeatureEngineer()
trainer = AnomalyDetectorTrainer()
predictor = AnomalyPredictor()
explainer = AnomalyExplainer()

# Global data storage
current_data = None
current_predictions = None
current_model_type = 'isolation_forest'
current_contamination = 0.1


# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)


@app.route('/')
def index():
    """Render the main dashboard page."""
    return render_template('dashboard.html')


@app.route('/upload')
def upload_page():
    """Render the upload page."""
    return render_template('upload.html')


@app.route('/analytics')
def analytics_page():
    """Render the analytics page."""
    return render_template('analytics.html')


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Handle file upload for multiple formats (CSV, Excel, JSON, Parquet) and auto-train/predict."""
    global current_data, current_predictions, current_model_type, current_contamination
    
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Accept multiple file formats
        allowed_extensions = {'.csv', '.xlsx', '.xls', '.json', '.parquet'}
        file_ext = os.path.splitext(file.filename)[1].lower()
        
        if file_ext not in allowed_extensions:
            return jsonify({'error': f'File must be one of: {", ".join(allowed_extensions)}'}), 400
        
        # Save file
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], file.filename)
        file.save(filepath)
        
        # Load data
        current_data = preprocessor.load_data(filepath)
        
        # Preprocess and engineer features
        current_data, _, _ = preprocessor.preprocess_pipeline(current_data)
        
        try:
            current_data = feature_engineer.engineer_features(current_data)
        except Exception as e:
            logger.error(f"Error in feature engineering: {str(e)}")
            # Continue without feature engineering if it fails
        
        # Reset predictions
        current_predictions = None
        
        # Auto-train with Isolation Forest (default)
        try:
            current_model_type = 'isolation_forest'
            current_contamination = 0.1
            
            # Train model
            result = trainer.train_models(current_data, model_type=current_model_type, contamination=current_contamination)
            
            # Load model for prediction
            predictor.load_model(current_model_type)
            
            # Make predictions
            current_predictions = predictor.predict(current_data)
            
            # Add explanations
            current_predictions = explainer.explain_batch(current_predictions)
            
            # Get statistics
            stats = predictor.get_statistics(current_data)
            
            return jsonify({
                'success': True,
                'message': f'{file_ext.upper()[1:]} file uploaded successfully. Auto-trained with Isolation Forest and predicted anomalies.',
                'rows': len(current_data),
                'columns': list(current_data.columns),
                'auto_trained': True,
                'model_type': current_model_type,
                'contamination': current_contamination,
                'anomalies_detected': int(stats.get('anomalies_detected', 0)),
                'statistics': stats
            })
        except Exception as e:
            logger.error(f"Error in auto-training: {str(e)}")
            # Return success even if training fails, user can manually train later
            return jsonify({
                'success': True,
                'message': f'{file_ext.upper()[1:]} file uploaded successfully. Auto-training failed, please train manually.',
                'rows': len(current_data),
                'columns': list(current_data.columns),
                'auto_trained': False
            })
    
    except Exception as e:
        logger.error(f"Error uploading file: {str(e)}")
        return jsonify({'error': 'File upload failed. Please check the file format and try again.'}), 500


@app.route('/api/train', methods=['POST'])
def train_model():
    """Train the anomaly detection model."""
    global current_data, current_model_type, current_contamination
    
    try:
        if current_data is None:
            return jsonify({'error': 'No data loaded. Please upload a file first.'}), 400
        
        # Get parameters from request
        data = request.get_json()
        model_type = data.get('model_type', 'isolation_forest')
        contamination = data.get('contamination', 0.1)
        
        current_model_type = model_type
        current_contamination = contamination
        
        # Train model
        result = trainer.train_models(current_data, model_type=model_type, contamination=contamination)
        
        # Load model for prediction
        predictor.load_model(model_type)
        
        return jsonify({
            'success': True,
            'message': f'{model_type} model trained successfully',
            'model_info': result
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/predict', methods=['POST'])
def predict_anomalies():
    """Predict anomalies on the current data."""
    global current_data, current_predictions
    
    try:
        if current_data is None:
            return jsonify({'error': 'No data loaded. Please upload a file first.'}), 400
        
        if not predictor.load_model(current_model_type):
            return jsonify({'error': 'Model not trained. Please train a model first.'}), 400
        
        # Make predictions
        current_predictions = predictor.predict(current_data)
        
        # Add explanations
        current_predictions = explainer.explain_batch(current_predictions)
        
        # Get statistics
        stats = predictor.get_statistics(current_data)
        
        return jsonify({
            'success': True,
            'message': 'Predictions completed',
            'statistics': stats,
            'anomalies_count': int(stats['anomalies_detected'])
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/anomalies', methods=['GET'])
def get_anomalies():
    """Get detected anomalies."""
    global current_predictions
    
    try:
        if current_predictions is None:
            return jsonify({'error': 'No predictions available. Please run predictions first.'}), 400
        
        # Get anomalies only
        anomalies = current_predictions[current_predictions['Status'] == 'Anomalous']
        
        # Convert to JSON-serializable format
        anomalies_list = []
        for idx, row in anomalies.head(100).iterrows():
            anomalies_list.append({
                'transaction_id': str(row.get('Transaction ID', idx)),
                'user_id': str(row.get('User ID', 'N/A')),
                'amount': float(row.get('Amount', 0)),
                'timestamp': str(row.get('Timestamp', 'N/A')),
                'merchant_category': str(row.get('Merchant Category', 'N/A')),
                'anomaly_score': float(row.get('Anomaly_Score', 0)),
                'status': str(row.get('Status', 'Unknown')),
                'explanation': str(row.get('Explanation', 'No explanation')),
                'confidence': float(row.get('Confidence', 0))
            })
        
        return jsonify({
            'success': True,
            'anomalies': anomalies_list,
            'total_count': len(anomalies)
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/explain', methods=['POST'])
def explain_anomaly():
    """Generate explanation for a specific transaction."""
    try:
        data = request.get_json()
        transaction_id = data.get('transaction_id')
        
        if current_predictions is None:
            return jsonify({'error': 'No predictions available'}), 400
        
        # Find the transaction
        transaction = current_predictions[current_predictions['Transaction ID'] == transaction_id]
        
        if transaction.empty:
            return jsonify({'error': 'Transaction not found'}), 404
        
        # Generate explanation
        explanation = explainer.explain_anomaly(transaction.iloc[0])
        feature_importance = explainer.get_feature_importance(transaction.iloc[0])
        
        return jsonify({
            'success': True,
            'explanation': explanation,
            'feature_importance': feature_importance
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    """Get overall statistics."""
    global current_data, current_predictions
    
    try:
        if current_data is None:
            return jsonify({'error': 'No data loaded'}), 400
        
        stats = {
            'total_transactions': len(current_data),
            'total_users': current_data['User ID'].nunique() if 'User ID' in current_data.columns else 0,
            'total_amount': float(current_data['Amount'].sum()) if 'Amount' in current_data.columns else 0,
            'average_amount': float(current_data['Amount'].mean()) if 'Amount' in current_data.columns else 0
        }
        
        if current_predictions is not None:
            pred_stats = predictor.get_statistics(current_data)
            stats.update(pred_stats)
        
        return jsonify({
            'success': True,
            'statistics': stats
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/radar-data', methods=['GET'])
def get_radar_data():
    """Get data for radar chart."""
    global current_data
    
    try:
        if current_data is None:
            return jsonify({'error': 'No data loaded'}), 400
        
        radar_data = explainer.generate_radar_data(current_data)
        
        return jsonify({
            'success': True,
            'radar_data': radar_data
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/time-series', methods=['GET'])
def get_time_series():
    """Get time series data for charting."""
    global current_data, current_predictions
    
    try:
        if current_data is None:
            return jsonify({'error': 'No data loaded'}), 400
        
        # Prepare time series data
        if 'Timestamp' in current_data.columns:
            df = current_data.copy()
            df['Timestamp'] = pd.to_datetime(df['Timestamp'])
            df = df.sort_values('Timestamp')
            
            # Group by date
            daily_data = df.groupby(df['Timestamp'].dt.date).agg({
                'Amount': ['sum', 'count', 'mean']
            }).reset_index()
            daily_data.columns = ['date', 'total_amount', 'transaction_count', 'avg_amount']
            
            time_series = []
            for _, row in daily_data.iterrows():
                time_series.append({
                    'date': str(row['date']),
                    'total_amount': float(row['total_amount']),
                    'transaction_count': int(row['transaction_count']),
                    'avg_amount': float(row['avg_amount'])
                })
            
            # Add anomaly markers if predictions exist
            anomalies = []
            if current_predictions is not None:
                anomaly_df = current_predictions[current_predictions['Status'] == 'Anomalous']
                if 'Timestamp' in anomaly_df.columns:
                    anomaly_df['Timestamp'] = pd.to_datetime(anomaly_df['Timestamp'])
                    for _, row in anomaly_df.iterrows():
                        anomalies.append({
                            'date': str(row['Timestamp'].date()),
                            'amount': float(row['Amount']),
                            'score': float(row['Anomaly_Score'])
                        })
            
            return jsonify({
                'success': True,
                'time_series': time_series,
                'anomalies': anomalies
            })
        else:
            return jsonify({'error': 'Timestamp column not found in data'}), 400
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/download-report', methods=['GET'])
def download_report():
    """Download anomaly report as CSV."""
    global current_predictions
    
    try:
        if current_predictions is None:
            return jsonify({'error': 'No predictions available'}), 400
        
        # Get anomalies only
        anomalies = current_predictions[current_predictions['Status'] == 'Anomalous']
        
        # Create CSV in memory
        output = io.StringIO()
        anomalies.to_csv(output, index=False)
        output.seek(0)
        
        # Send file
        return send_file(
            io.BytesIO(output.getvalue().encode('utf-8')),
            mimetype='text/csv',
            as_attachment=True,
            download_name=f'anomaly_report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.csv'
        )
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/model-info', methods=['GET'])
def get_model_info():
    """Get information about the current model."""
    global current_model_type
    
    try:
        info = trainer.get_model_info(current_model_type)
        
        return jsonify({
            'success': True,
            'model_info': info
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=7860, debug=True)
