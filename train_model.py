import pandas as pd
from utils.preprocessing import DataPreprocessor
from utils.feature_engineering import FeatureEngineer
from model.train import AnomalyDetectorTrainer

# Load the transformed Kaggle dataset
print("Loading dataset...")
df = pd.read_csv('data/sample.csv')
print(f"Loaded {len(df)} transactions")

# Preprocess the data
print("Preprocessing data...")
preprocessor = DataPreprocessor()
df_processed, _, _ = preprocessor.preprocess_pipeline(df)

# Engineer features
print("Engineering features...")
feature_engineer = FeatureEngineer()
df_engineered = feature_engineer.engineer_features(df_processed)

# Train the model
print("Training Isolation Forest model...")
trainer = AnomalyDetectorTrainer()
result = trainer.train_models(df_engineered, model_type='isolation_forest', contamination=0.1)

print("\n=== Training Complete ===")
print(f"Model type: {result['model_type']}")
print(f"Contamination: {result['contamination']}")
print(f"Feature columns: {result['feature_columns']}")
print(f"Number of samples: {result['n_samples']}")
print(f"Number of features: {result['n_features']}")

print("\nModel saved to model/ directory")
print("You can now run predictions on the dashboard")
