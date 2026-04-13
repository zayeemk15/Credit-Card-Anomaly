import pandas as pd
import numpy as np
import joblib
import os
from typing import Dict, List, Tuple, Any
from model.train import AnomalyDetectorTrainer


class AnomalyPredictor:
    """Predict anomalies in credit card transactions."""
    
    def __init__(self, model_dir: str = 'model'):
        self.model_dir = model_dir
        self.trainer = AnomalyDetectorTrainer(model_dir)
        self.current_model = None
        self.current_scaler = None
        self.feature_columns = []
    
    def load_model(self, model_type: str = 'isolation_forest') -> bool:
        """Load the trained model."""
        success = self.trainer.load_model(model_type)
        if success:
            self.current_model = self.trainer.models[model_type]
            self.current_scaler = self.trainer.scalers[model_type]
            self.feature_columns = self.trainer.feature_columns
        return success
    
    def prepare_features(self, df: pd.DataFrame) -> np.ndarray:
        """Prepare features for prediction."""
        df = df.copy()
        
        # Select available feature columns
        available_features = [col for col in self.feature_columns if col in df.columns]
        
        if not available_features:
            # Fallback to Amount if available
            if 'Amount' in df.columns:
                available_features = ['Amount']
            else:
                raise ValueError("No valid features found in dataframe")
        
        # Fill missing values with median
        for col in available_features:
            if col in df.columns:
                df[col] = df[col].fillna(df[col].median())
        
        X = df[available_features].values
        
        # Scale features
        if self.current_scaler is not None:
            X_scaled = self.current_scaler.transform(X)
        else:
            X_scaled = X
        
        return X_scaled, available_features
    
    def predict(self, df: pd.DataFrame) -> pd.DataFrame:
        """Predict anomalies for transactions."""
        if self.current_model is None:
            raise ValueError("No model loaded. Call load_model() first.")
        
        df = df.copy()
        
        # Prepare features
        X_scaled, used_features = self.prepare_features(df)
        
        # Get predictions
        predictions = self.current_model.predict(X_scaled)
        
        # Get anomaly scores
        if hasattr(self.current_model, 'decision_function'):
            scores = self.current_model.decision_function(X_scaled)
        elif hasattr(self.current_model, 'score_samples'):
            scores = self.current_model.score_samples(X_scaled)
        else:
            scores = np.zeros(len(X_scaled))
        
        # Convert predictions to labels (-1 = anomaly, 1 = normal)
        df['Prediction'] = predictions
        df['Anomaly_Score'] = scores
        df['Status'] = df['Prediction'].apply(lambda x: 'Anomalous' if x == -1 else 'Normal')
        df['Confidence'] = np.abs(scores) / (np.max(np.abs(scores)) + 1e-8)
        
        return df
    
    def predict_single(self, transaction: Dict[str, Any]) -> Dict[str, Any]:
        """Predict anomaly for a single transaction."""
        df = pd.DataFrame([transaction])
        result = self.predict(df)
        
        return {
            'transaction_id': transaction.get('Transaction ID', 'Unknown'),
            'prediction': result.iloc[0]['Status'],
            'anomaly_score': float(result.iloc[0]['Anomaly_Score']),
            'confidence': float(result.iloc[0]['Confidence'])
        }
    
    def get_anomalies(self, df: pd.DataFrame) -> pd.DataFrame:
        """Get only the anomalous transactions."""
        predictions = self.predict(df)
        anomalies = predictions[predictions['Status'] == 'Anomalous']
        return anomalies
    
    def get_statistics(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Get prediction statistics."""
        predictions = self.predict(df)
        
        total = len(predictions)
        anomalies = len(predictions[predictions['Status'] == 'Anomalous'])
        normal = total - anomalies
        
        return {
            'total_transactions': total,
            'anomalies_detected': anomalies,
            'normal_transactions': normal,
            'detection_rate': (anomalies / total * 100) if total > 0 else 0,
            'average_anomaly_score': float(predictions[predictions['Status'] == 'Anomalous']['Anomaly_Score'].mean()) if anomalies > 0 else 0
        }
    
    def batch_predict(self, df: pd.DataFrame, batch_size: int = 1000) -> pd.DataFrame:
        """Predict in batches for large datasets."""
        results = []
        
        for i in range(0, len(df), batch_size):
            batch = df.iloc[i:i + batch_size]
            batch_result = self.predict(batch)
            results.append(batch_result)
        
        return pd.concat(results, ignore_index=True)
