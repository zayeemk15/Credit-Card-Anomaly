import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor
from sklearn.preprocessing import StandardScaler
import joblib
import os
from typing import Dict, Tuple, Any


class AnomalyDetectorTrainer:
    """Train anomaly detection models for credit card transactions."""
    
    def __init__(self, model_dir: str = 'model'):
        self.model_dir = model_dir
        self.models = {}
        self.scalers = {}
        self.feature_columns = []
        
        # Create model directory if it doesn't exist
        os.makedirs(model_dir, exist_ok=True)
    
    def prepare_features(self, df: pd.DataFrame) -> Tuple[np.ndarray, list]:
        """Prepare features for training."""
        df = df.copy()
        
        # Select numerical features
        feature_cols = []
        
        # Core features
        if 'Amount' in df.columns:
            feature_cols.append('Amount')
        if 'Amount_ZScore' in df.columns:
            feature_cols.append('Amount_ZScore')
        if 'AmountRatio_Mean' in df.columns:
            feature_cols.append('AmountRatio_Mean')
        
        # Time features
        if 'Hour' in df.columns:
            feature_cols.append('Hour')
        if 'DayOfWeek' in df.columns:
            feature_cols.append('DayOfWeek')
        if 'IsWeekend' in df.columns:
            feature_cols.append('IsWeekend')
        if 'IsNight' in df.columns:
            feature_cols.append('IsNight')
        if 'Hour_Distance' in df.columns:
            feature_cols.append('Hour_Distance')
        
        # Frequency features
        if 'TimeSinceLastTx' in df.columns:
            feature_cols.append('TimeSinceLastTx')
        if 'TxCount_Window' in df.columns:
            feature_cols.append('TxCount_Window')
        
        # Category features
        if 'Category_Entropy' in df.columns:
            feature_cols.append('Category_Entropy')
        if 'Merchant_Category_Encoded' in df.columns:
            feature_cols.append('Merchant_Category_Encoded')
        
        # Filter to only columns that exist
        available_features = [col for col in feature_cols if col in df.columns]
        
        if not available_features:
            # Fallback to basic features
            available_features = ['Amount']
        
        # Fill missing values
        for col in available_features:
            df[col] = df[col].fillna(df[col].median())
        
        self.feature_columns = available_features
        X = df[available_features].values
        
        return X, available_features
    
    def train_isolation_forest(
        self, 
        X: np.ndarray, 
        contamination: float = 0.1,
        n_estimators: int = 100,
        random_state: int = 42
    ) -> IsolationForest:
        """Train Isolation Forest model."""
        model = IsolationForest(
            contamination=contamination,
            n_estimators=n_estimators,
            random_state=random_state,
            n_jobs=-1
        )
        model.fit(X)
        return model
    
    def train_lof(
        self,
        X: np.ndarray,
        contamination: float = 0.1,
        n_neighbors: int = 20
    ) -> LocalOutlierFactor:
        """Train Local Outlier Factor model."""
        model = LocalOutlierFactor(
            contamination=contamination,
            n_neighbors=n_neighbors,
            novelty=True
        )
        model.fit(X)
        return model
    
    def train_models(
        self,
        df: pd.DataFrame,
        model_type: str = 'isolation_forest',
        contamination: float = 0.1
    ) -> Dict[str, Any]:
        """Train selected anomaly detection model."""
        # Prepare features
        X, feature_cols = self.prepare_features(df)
        
        # Scale features
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Train model based on type
        if model_type == 'isolation_forest':
            model = self.train_isolation_forest(X_scaled, contamination=contamination)
        elif model_type == 'lof':
            model = self.train_lof(X_scaled, contamination=contamination)
        else:
            raise ValueError(f"Unknown model type: {model_type}")
        
        # Store model and scaler
        self.models[model_type] = model
        self.scalers[model_type] = scaler
        
        # Save models
        self.save_model(model_type)
        
        return {
            'model_type': model_type,
            'contamination': contamination,
            'feature_columns': feature_cols,
            'n_samples': len(X),
            'n_features': X.shape[1]
        }
    
    def save_model(self, model_type: str):
        """Save trained model and scaler to disk."""
        model_path = os.path.join(self.model_dir, f'{model_type}_model.pkl')
        scaler_path = os.path.join(self.model_dir, f'{model_type}_scaler.pkl')
        
        joblib.dump(self.models[model_type], model_path)
        joblib.dump(self.scalers[model_type], scaler_path)
        joblib.dump(self.feature_columns, os.path.join(self.model_dir, 'feature_columns.pkl'))
    
    def load_model(self, model_type: str):
        """Load trained model and scaler from disk."""
        model_path = os.path.join(self.model_dir, f'{model_type}_model.pkl')
        scaler_path = os.path.join(self.model_dir, f'{model_type}_scaler.pkl')
        
        if os.path.exists(model_path) and os.path.exists(scaler_path):
            self.models[model_type] = joblib.load(model_path)
            self.scalers[model_type] = joblib.load(scaler_path)
            self.feature_columns = joblib.load(os.path.join(self.model_dir, 'feature_columns.pkl'))
            return True
        return False
    
    def get_model_info(self, model_type: str) -> Dict[str, Any]:
        """Get information about the trained model."""
        if model_type not in self.models:
            return {}
        
        model = self.models[model_type]
        
        info = {
            'model_type': model_type,
            'feature_columns': self.feature_columns,
            'is_trained': True
        }
        
        if model_type == 'isolation_forest':
            info.update({
                'n_estimators': model.n_estimators,
                'contamination': model.contamination,
                'max_samples': model.max_samples
            })
        elif model_type == 'lof':
            info.update({
                'n_neighbors': model.n_neighbors,
                'contamination': model.contamination
            })
        
        return info
