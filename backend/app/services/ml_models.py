import os
import joblib
from tensorflow.keras.models import load_model
import xgboost as xgb

BASE_DIR = os.path.dirname(
    os.path.dirname(
        os.path.dirname(
            os.path.abspath(__file__)
        )
    )
)

ML_DIR = os.path.join(BASE_DIR, "ml_models")


# ============================================================
# RECOVERY MODEL
# ============================================================



recovery_model = xgb.XGBRegressor()   # XGBClassifier if it's a classifier
recovery_model.load_model(
    os.path.join(ML_DIR, "FINAL_personalized_recovery_xgboost.ubj")
)
recovery_imputer = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_personalized_recovery_imputer.pkl"
    )
)

recovery_features = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_recovery_features.pkl"
    )
)


# ============================================================
# SLEEP MODEL
# ============================================================

sleep_model = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_sleep_quality_leakage_free_xgboost.pkl"
    )
)

sleep_imputer = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_sleep_quality_leakage_free_imputer.pkl"
    )
)

sleep_features = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_sleep_quality_leakage_free_features.pkl"
    )
)


# ============================================================
# STRESS / FATIGUE MODEL
# ============================================================

stress_model = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_stress_fatigue_xgboost.pkl"
    )
)

stress_imputer = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_stress_fatigue_imputer.pkl"
    )
)

stress_features = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_stress_fatigue_features.pkl"
    )
)


# ============================================================
# HEART HEALTH RISK
# ============================================================

heart_risk_config = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_heart_health_risk_config.pkl"
    )
)



anomaly_model = joblib.load(
    os.path.join(ML_DIR, "FINAL_anomaly_isolation_forest.pkl")
)

anomaly_imputer = joblib.load(
    os.path.join(ML_DIR, "FINAL_anomaly_imputer.pkl")
)

anomaly_scaler = joblib.load(
    os.path.join(ML_DIR, "FINAL_anomaly_scaler.pkl")
)

anomaly_features = joblib.load(
    os.path.join(ML_DIR, "FINAL_anomaly_features.pkl")
)



# LSTM Recovery Forecast
lstm_recovery_model = load_model(
    os.path.join(
        ML_DIR,
        "FINAL_personalized_recovery_lstm.keras"
    )
)

lstm_imputer = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_personalized_lstm_imputer.pkl"
    )
)

lstm_feature_scaler = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_personalized_lstm_feature_scaler.pkl"
    )
)

lstm_target_scaler = joblib.load(
    os.path.join(
        ML_DIR,
        "FINAL_personalized_lstm_target_scaler.pkl"
    )
)


print("==========================================")
print("AI MODELS LOADED SUCCESSFULLY")
print("==========================================")

print("Recovery features :", len(recovery_features))
print("Sleep features    :", len(sleep_features))
print("Stress features   :", len(stress_features))
print("Heart risk config :", bool(heart_risk_config))

print("Anomaly features:", len(anomaly_features))

print("LSTM model        : Loaded")
print("LSTM imputer      : Loaded")
print("LSTM feature scaler : Loaded")
print("LSTM target scaler  : Loaded")