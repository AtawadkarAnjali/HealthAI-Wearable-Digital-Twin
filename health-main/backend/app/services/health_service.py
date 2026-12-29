import numpy as np
import pandas as pd

from app.database.connection import get_database
from app.services import ml_models

from app.services.explainability import (
    explain_recovery,
    explain_sleep,
    explain_stress
)


# ============================================================
# CONVERT NUMPY / PANDAS VALUES TO PYTHON TYPES
# ============================================================

def to_python(value):

    if value is None:
        return None

    # NumPy integer
    if isinstance(value, np.integer):
        return int(value)

    # NumPy float
    if isinstance(value, np.floating):

        if np.isnan(value) or np.isinf(value):
            return None

        return float(value)

    # NumPy boolean
    if isinstance(value, np.bool_):
        return bool(value)

    # NumPy array
    if isinstance(value, np.ndarray):
        return value.tolist()

    # Pandas NA / NaN
    try:

        if pd.isna(value):
            return None

    except (TypeError, ValueError):

        pass

    return value


# ============================================================
# GET USER HEALTH HISTORY
# ============================================================

async def get_health_history(email: str):

    db = get_database()

    cursor = db.health_data.find(
        {
            "user_email": email
        }
    )

    records = await cursor.to_list(
        length=None
    )

    if not records:
        return None

    return records


# ============================================================
# PREPARE HEALTH DATAFRAME
# ============================================================

def prepare_health_dataframe(records):

    df = pd.DataFrame(records)

    if df.empty:
        return df

    # ========================================================
    # REMOVE MONGODB ID
    # ========================================================

    if "_id" in df.columns:

        df = df.drop(
            columns=["_id"]
        )

    # ========================================================
    # TIMESTAMP
    # ========================================================

    if "timestamp" not in df.columns:

        df["timestamp"] = pd.date_range(
            start=(
                pd.Timestamp.now().normalize()
                - pd.Timedelta(
                    days=len(df) - 1
                )
            ),
            periods=len(df),
            freq="D"
        )

    else:

        df["timestamp"] = pd.to_datetime(
            df["timestamp"],
            errors="coerce"
        )

        # Fill missing timestamps
        if df["timestamp"].isna().any():

            generated_dates = pd.date_range(
                start=(
                    pd.Timestamp.now().normalize()
                    - pd.Timedelta(
                        days=len(df) - 1
                    )
                ),
                periods=len(df),
                freq="D"
            )

            missing = df["timestamp"].isna()

            df.loc[missing, "timestamp"] = (
                generated_dates[missing]
            )

    # ========================================================
    # SORT CHRONOLOGICALLY
    # ========================================================

    df = (
        df
        .sort_values("timestamp")
        .reset_index(drop=True)
    )

    # ========================================================
    # NUMERIC COLUMNS
    # ========================================================

    numeric_columns = [

        "heart_rate",
        "steps",
        "sleep_hours",
        "calories",

        "hrv",
        "resting_heart_rate",
        "respiratory_rate",

        "day_strain",
        "activity_strain",
        "activity_duration_min",
        "activity_calories",
        "calories_burned",

        "avg_heart_rate",
        "max_heart_rate",

        "sleep_efficiency",
        "wake_ups",

        "skin_temp_deviation",

        "age",
        "weight_kg",
        "height_cm"

    ]

    for column in numeric_columns:

        if column not in df.columns:

            df[column] = np.nan

        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    return df


# ============================================================
# CREATE HISTORICAL FEATURES
# ============================================================

def create_features(df):

    df = df.copy()

    # ========================================================
    # BASIC FALLBACKS
    # ========================================================

    df["avg_heart_rate"] = (
        df["avg_heart_rate"]
        .fillna(
            df["heart_rate"]
        )
    )

    df["max_heart_rate"] = (
        df["max_heart_rate"]
        .fillna(
            df["heart_rate"]
        )
    )

    # ========================================================
    # IMPORTANT VARIABLES
    # ========================================================

    variables = [

        "hrv",
        "resting_heart_rate",
        "day_strain",
        "activity_strain",

        "activity_duration_min",
        "activity_calories",

        "calories",
        "calories_burned",

        "avg_heart_rate",
        "max_heart_rate",

        "respiratory_rate",
        "skin_temp_deviation",

        "sleep_hours",
        "sleep_efficiency",
        "wake_ups"

    ]

    # ========================================================
    # CREATE MISSING COLUMNS
    # ========================================================

    for column in variables:

        if column not in df.columns:

            df[column] = np.nan

    # ========================================================
    # CALORIES FALLBACK
    # ========================================================

    df["calories_burned"] = (
        df["calories_burned"]
        .fillna(
            df["calories"]
        )
    )

    # ========================================================
    # LAG + 3 DAY + 7 DAY FEATURES
    # ========================================================

    for column in variables:

        df[f"{column}_lag1"] = (
            df[column]
            .shift(1)
        )

        df[f"{column}_3d_avg"] = (
            df[column]
            .shift(1)
            .rolling(
                window=3,
                min_periods=1
            )
            .mean()
        )

        df[f"{column}_7d_avg"] = (
            df[column]
            .shift(1)
            .rolling(
                window=7,
                min_periods=1
            )
            .mean()
        )

    # ========================================================
    # 7 DAY CHANGE
    # ========================================================

    change_variables = [

        "hrv",
        "resting_heart_rate",
        "day_strain",
        "activity_strain",
        "avg_heart_rate",
        "calories_burned",
        "activity_calories"

    ]

    for column in change_variables:

        df[f"{column}_change_7d"] = (
            df[column]
            - df[column].shift(7)
        )

    # ========================================================
    # 14 DAY PERSONAL DEVIATION
    # ========================================================

    deviation_variables = [

        "hrv",
        "resting_heart_rate",
        "day_strain",
        "activity_strain"

    ]

    for column in deviation_variables:

        historical_mean = (
            df[column]
            .shift(1)
            .rolling(
                window=14,
                min_periods=1
            )
            .mean()
        )

        df[f"{column}_deviation_14d"] = (
            df[column]
            - historical_mean
        )

    # ========================================================
    # PREVIOUS HEALTH VALUES
    # ========================================================

    previous_mapping = {

        "previous_sleep":
            "sleep_hours",

        "previous_sleep_efficiency":
            "sleep_efficiency",

        "previous_hrv":
            "hrv",

        "previous_resting_heart_rate":
            "resting_heart_rate",

        "previous_day_strain":
            "day_strain",

        "previous_activity_strain":
            "activity_strain",

        "previous_activity_duration_min":
            "activity_duration_min",

        "previous_activity_calories":
            "activity_calories",

        "previous_calories_burned":
            "calories_burned",

        "previous_avg_heart_rate":
            "avg_heart_rate",

        "previous_max_heart_rate":
            "max_heart_rate",

        "previous_respiratory_rate":
            "respiratory_rate",

        "previous_skin_temp_deviation":
            "skin_temp_deviation"

    }

    for feature, source in previous_mapping.items():

        df[feature] = (
            df[source]
            .shift(1)
        )

    # ========================================================
    # PERSONAL 7 DAY FEATURES
    # ========================================================

    df["hrv_7d_avg"] = (
        df["hrv"]
        .shift(1)
        .rolling(
            7,
            min_periods=1
        )
        .mean()
    )

    df["rhr_7d_avg"] = (
        df["resting_heart_rate"]
        .shift(1)
        .rolling(
            7,
            min_periods=1
        )
        .mean()
    )

    df["day_strain_7d_avg"] = (
        df["day_strain"]
        .shift(1)
        .rolling(
            7,
            min_periods=1
        )
        .mean()
    )

    df["activity_strain_7d_avg"] = (
        df["activity_strain"]
        .shift(1)
        .rolling(
            7,
            min_periods=1
        )
        .mean()
    )

    # ========================================================
    # ENSURE MODEL FEATURES EXIST
    # ========================================================

    for feature in ml_models.recovery_features:

        if feature not in df.columns:

            df[feature] = np.nan

    for feature in ml_models.sleep_features:

        if feature not in df.columns:

            df[feature] = np.nan

    for feature in ml_models.stress_features:

        if feature not in df.columns:

            df[feature] = np.nan

    return df



# ============================================================
# CREATE LSTM FEATURES
# EXACTLY ALIGNED WITH FINAL LSTM TRAINING
# ============================================================

def create_lstm_features(df):

    data = df.copy()

    # ========================================================
    # REQUIRED RAW COLUMNS
    # ========================================================

    required_columns = [

        "age",
        "weight_kg",
        "height_cm",

        "hrv",
        "resting_heart_rate",
        "respiratory_rate",
        "skin_temp_deviation",

        "hrv_baseline",
        "rhr_baseline",

        "sleep_hours",
        "sleep_efficiency",
        "sleep_performance",
        "light_sleep_hours",
        "rem_sleep_hours",
        "deep_sleep_hours",

        "day_strain",
        "activity_strain",
        "activity_duration_min",
        "activity_calories",

        "calories_burned",
        "avg_heart_rate",
        "max_heart_rate",

        "recovery_score"

    ]

    for column in required_columns:

        if column not in data.columns:
            data[column] = np.nan

        data[column] = pd.to_numeric(
            data[column],
            errors="coerce"
        )

    # ========================================================
    # FALLBACK HEART RATE
    # ========================================================

    data["avg_heart_rate"] = (
        data["avg_heart_rate"]
        .fillna(data["heart_rate"])
        if "heart_rate" in data.columns
        else data["avg_heart_rate"]
    )

    data["max_heart_rate"] = (
        data["max_heart_rate"]
        .fillna(data["heart_rate"])
        if "heart_rate" in data.columns
        else data["max_heart_rate"]
    )

    # ========================================================
    # SORT BY TIME
    # ========================================================

    data = (
        data
        .sort_values("timestamp")
        .reset_index(drop=True)
    )

    # ========================================================
    # PERSONAL BASELINES
    # PREVIOUS OBSERVATIONS ONLY
    # ========================================================

    hrv_baseline_past = (
        data["hrv"]
        .shift(1)
        .expanding()
        .mean()
    )

    rhr_baseline_past = (
        data["resting_heart_rate"]
        .shift(1)
        .expanding()
        .mean()
    )

    data["hrv_baseline_used"] = (
        data["hrv_baseline"]
        .fillna(hrv_baseline_past)
    )

    data["rhr_baseline_used"] = (
        data["rhr_baseline"]
        .fillna(rhr_baseline_past)
    )

    data["hrv_deviation"] = (
        data["hrv"]
        - data["hrv_baseline_used"]
    )

    data["rhr_deviation"] = (
        data["resting_heart_rate"]
        - data["rhr_baseline_used"]
    )

    # ========================================================
    # SLEEP RATIOS
    # ========================================================

    sleep_safe = (
        data["sleep_hours"]
        .replace(0, np.nan)
    )

    data["deep_sleep_ratio"] = (
        data["deep_sleep_hours"]
        / sleep_safe
    )

    data["rem_sleep_ratio"] = (
        data["rem_sleep_hours"]
        / sleep_safe
    )

    data["light_sleep_ratio"] = (
        data["light_sleep_hours"]
        / sleep_safe
    )

    # ========================================================
    # PERSONAL SLEEP AVERAGE
    # ========================================================

    data["personal_sleep_avg"] = (
        data["sleep_hours"]
        .shift(1)
        .expanding()
        .mean()
    )

    data["sleep_debt"] = (
        data["personal_sleep_avg"]
        - data["sleep_hours"]
    )

    # ========================================================
    # PREVIOUS DAY
    # ========================================================

    data["previous_strain"] = (
        data["day_strain"]
        .shift(1)
    )

    data["previous_sleep"] = (
        data["sleep_hours"]
        .shift(1)
    )

    # ========================================================
    # LEAKAGE-SAFE ROLLING FEATURES
    # ========================================================

    rolling_features = [

        "hrv",
        "resting_heart_rate",
        "sleep_hours",
        "sleep_efficiency",
        "day_strain",
        "activity_strain",
        "recovery_score"

    ]

    for feature in rolling_features:

        data[f"{feature}_3d_avg"] = (
            data[feature]
            .shift(1)
            .rolling(
                3,
                min_periods=1
            )
            .mean()
        )

        data[f"{feature}_7d_avg"] = (
            data[feature]
            .shift(1)
            .rolling(
                7,
                min_periods=1
            )
            .mean()
        )

    # ========================================================
    # PERSONAL STRAIN
    # ========================================================

    data["personal_strain_avg"] = (
        data["day_strain"]
        .shift(1)
        .expanding()
        .mean()
    )

    data["strain_deviation"] = (
        data["day_strain"]
        - data["personal_strain_avg"]
    )

    # ========================================================
    # 7-DAY PHYSIOLOGICAL CHANGES
    # ========================================================

    data["hrv_change_7d"] = (
        data["hrv"]
        - data["hrv_7d_avg"]
    )

    data["rhr_change_7d"] = (
        data["resting_heart_rate"]
        - data["resting_heart_rate_7d_avg"]
    )

    # ========================================================
    # EXACT 45 FEATURES FROM TRAINING
    # ========================================================

    features = [

        "age",
        "weight_kg",
        "height_cm",

        "hrv",
        "resting_heart_rate",
        "respiratory_rate",
        "skin_temp_deviation",

        "hrv_deviation",
        "rhr_deviation",
        "hrv_change_7d",
        "rhr_change_7d",

        "sleep_hours",
        "sleep_efficiency",
        "sleep_performance",
        "light_sleep_hours",
        "rem_sleep_hours",
        "deep_sleep_hours",

        "deep_sleep_ratio",
        "rem_sleep_ratio",
        "light_sleep_ratio",
        "sleep_debt",

        "day_strain",
        "activity_strain",
        "activity_duration_min",
        "activity_calories",
        "calories_burned",
        "avg_heart_rate",
        "max_heart_rate",

        "strain_deviation",

        "previous_strain",
        "previous_sleep",

        "recovery_score_3d_avg",
        "recovery_score_7d_avg",

        "hrv_3d_avg",
        "hrv_7d_avg",

        "resting_heart_rate_3d_avg",
        "resting_heart_rate_7d_avg",

        "sleep_hours_3d_avg",
        "sleep_hours_7d_avg",

        "sleep_efficiency_3d_avg",
        "sleep_efficiency_7d_avg",

        "day_strain_3d_avg",
        "day_strain_7d_avg",

        "activity_strain_3d_avg",
        "activity_strain_7d_avg"

    ]

    # ========================================================
    # ENSURE ALL FEATURES EXIST
    # ========================================================

    for feature in features:

        if feature not in data.columns:
            data[feature] = np.nan

    return data, features



# ============================================================
# LSTM - NEXT-DAY RECOVERY FORECAST
# ============================================================

def predict_next_day_recovery_lstm(df):

    if df.empty:
        return None

    # ========================================================
    # CREATE EXACT LSTM FEATURES
    # ========================================================

    data, features = create_lstm_features(df)

    # ========================================================
    # REQUIRE 14 DAYS
    # ========================================================

    if len(data) < 7:

        return {
            "prediction": None,
            "available_days": int(len(data)),
            "required_days": 7,
            "message": (
                "At least 7 days of health history "
                "are required for the recovery forecast."
            )
        }

    # ========================================================
    # TAKE PREVIOUS 14 DAYS
    # ========================================================

    sequence_df = data[
        features
    ].tail(7)

    # ========================================================
    # CLEAN VALUES
    # ========================================================

    sequence_df = sequence_df.replace(
        [np.inf, -np.inf],
        np.nan
    )

    # ========================================================
    # IMPUTE
    # SAME AS TRAINING
    # ========================================================

    sequence_imputed = (
        ml_models.lstm_imputer
        .transform(sequence_df)
    )

    # ========================================================
    # ROBUST SCALING
    # SAME AS TRAINING
    # ========================================================

    sequence_scaled = (
        ml_models.lstm_feature_scaler
        .transform(sequence_imputed)
    )

    # ========================================================
    # CREATE LSTM INPUT
    # Shape = (1, 7, 45)
    # ========================================================

    X = np.asarray(
        sequence_scaled,
        dtype=np.float32
    )

    X = np.expand_dims(
        X,
        axis=0
    )

    # ========================================================
    # PREDICT
    # ========================================================

    prediction_scaled = (
        ml_models.lstm_recovery_model
        .predict(
            X,
            verbose=0
        )
        .reshape(-1, 1)
    )

    # ========================================================
    # INVERSE TARGET SCALING
    # ========================================================

    prediction = (
        ml_models.lstm_target_scaler
        .inverse_transform(
            prediction_scaled
        )
        .ravel()[0]
    )

    # ========================================================
    # KEEP RECOVERY BETWEEN 0 AND 100
    # ========================================================

    prediction = np.clip(
        prediction,
        0,
        100
    )

    prediction = round(
        float(prediction),
        2
    )

    # ========================================================
    # CATEGORY
    # ========================================================

    if prediction >= 80:

        category = "Excellent"

    elif prediction >= 65:

        category = "Good"

    elif prediction >= 50:

        category = "Moderate"

    else:

        category = "Needs Attention"

    return {

        "prediction": prediction,

        "category": category,

        "forecast": "Next-Day Recovery",

        "sequence_days": 7,

        "features_used": len(features),

        "message": (
            "Recovery forecast generated using "
            "the previous 7 days of personalized "
            "health data."
        )

    }


    
# ============================================================
# GET LATEST ROW
# ============================================================

def get_latest_row(df):

    if df.empty:
        return None

    return df.iloc[-1]


# ============================================================
# PREPARE MODEL INPUT
# ============================================================

def prepare_model_input(
    row,
    features,
    imputer
):

    X = pd.DataFrame(
        [row[features]]
    )

    X = X.replace(
        [np.inf, -np.inf],
        np.nan
    )

    X = imputer.transform(X)

    return X


# ============================================================
# RECOVERY PREDICTION
# ============================================================

def predict_recovery(df):

    row = get_latest_row(df)

    if row is None:
        return None

    X = prepare_model_input(
        row,
        ml_models.recovery_features,
        ml_models.recovery_imputer
    )

    prediction = (
        ml_models.recovery_model
        .predict(X)[0]
    )

    return round(
        float(prediction),
        2
    )


# ============================================================
# SLEEP QUALITY PREDICTION
# ============================================================

def predict_sleep_quality(df):

    row = get_latest_row(df)

    if row is None:
        return None

    X = prepare_model_input(
        row,
        ml_models.sleep_features,
        ml_models.sleep_imputer
    )

    prediction = (
        ml_models.sleep_model
        .predict(X)[0]
    )

    probability = None

    if hasattr(
        ml_models.sleep_model,
        "predict_proba"
    ):

        probabilities = (
            ml_models.sleep_model
            .predict_proba(X)[0]
        )

        probability = round(
            float(
                np.max(
                    probabilities
                )
            ) * 100,
            2
        )

    return {

        "prediction":
            to_python(prediction),

        "confidence":
            probability

    }


# ============================================================
# STRESS / FATIGUE PREDICTION
# ============================================================

def predict_stress_fatigue(df):

    row = get_latest_row(df)

    if row is None:
        return None

    X = prepare_model_input(
        row,
        ml_models.stress_features,
        ml_models.stress_imputer
    )

    prediction = (
        ml_models.stress_model
        .predict(X)[0]
    )

    probability = None

    if hasattr(
        ml_models.stress_model,
        "predict_proba"
    ):

        probabilities = (
            ml_models.stress_model
            .predict_proba(X)[0]
        )

        probability = round(
            float(
                np.max(
                    probabilities
                )
            ) * 100,
            2
        )

    return {

        "prediction":
            to_python(prediction),

        "confidence":
            probability

    }


# ============================================================
# EXPLAINABLE AI
# ============================================================

def generate_explanations(df):

    explanations = {

        "recovery": None,

        "sleep": None,

        "stress": None

    }

    row = get_latest_row(df)

    if row is None:

        return explanations

    # ========================================================
    # RECOVERY SHAP
    # ========================================================

    try:

        X = prepare_model_input(
            row,
            ml_models.recovery_features,
            ml_models.recovery_imputer
        )

        explanations["recovery"] = (
            explain_recovery(
                X,
                ml_models.recovery_model,
                ml_models.recovery_features
            )
        )

    except Exception as e:

        explanations["recovery"] = {
            "error": str(e)
        }

    # ========================================================
    # SLEEP SHAP
    # ========================================================

    try:

        X = prepare_model_input(
            row,
            ml_models.sleep_features,
            ml_models.sleep_imputer
        )

        explanations["sleep"] = (
            explain_sleep(
                X,
                ml_models.sleep_model,
                ml_models.sleep_features
            )
        )

    except Exception as e:

        explanations["sleep"] = {
            "error": str(e)
        }

    # ========================================================
    # STRESS SHAP
    # ========================================================

    try:

        X = prepare_model_input(
            row,
            ml_models.stress_features,
            ml_models.stress_imputer
        )

        explanations["stress"] = (
            explain_stress(
                X,
                ml_models.stress_model,
                ml_models.stress_features
            )
        )

    except Exception as e:

        explanations["stress"] = {
            "error": str(e)
        }

    return explanations


# ============================================================
# HEART HEALTH RISK
# ============================================================

def calculate_heart_health_risk(df):

    if df.empty:
        return None

    data = df.copy()

    required = [

        "hrv",

        "resting_heart_rate",

        "respiratory_rate",

        "day_strain"

    ]

    for column in required:

        if column not in data.columns:

            data[column] = np.nan

    # ========================================================
    # PERSONAL BASELINES
    # ========================================================

    data["hrv_personal_baseline"] = (
        data["hrv"]
        .shift(1)
        .expanding()
        .mean()
    )

    data["rhr_personal_baseline"] = (
        data["resting_heart_rate"]
        .shift(1)
        .expanding()
        .mean()
    )

    data["resp_personal_baseline"] = (
        data["respiratory_rate"]
        .shift(1)
        .expanding()
        .mean()
    )

    # ========================================================
    # 7 DAY AVERAGES
    # ========================================================

    for feature in [

        "hrv",

        "resting_heart_rate",

        "respiratory_rate",

        "day_strain"

    ]:

        data[f"{feature}_7d_avg"] = (
            data[feature]
            .shift(1)
            .rolling(
                7,
                min_periods=1
            )
            .mean()
        )

    latest = data.iloc[-1]

    # ========================================================
    # HRV RISK
    # ========================================================

    hrv_baseline = (
        latest["hrv_personal_baseline"]
    )

    hrv_current = (
        latest["hrv"]
    )

    if (

        pd.notna(hrv_baseline)

        and hrv_baseline != 0

        and pd.notna(hrv_current)

    ):

        hrv_drop_percent = (

            (
                hrv_baseline
                - hrv_current
            )

            / abs(hrv_baseline)

        ) * 100

        hrv_risk = np.clip(
            hrv_drop_percent,
            0,
            100
        )

    else:

        hrv_risk = 0

    # ========================================================
    # RHR RISK
    # ========================================================

    rhr_baseline = (
        latest["rhr_personal_baseline"]
    )

    rhr_current = (
        latest["resting_heart_rate"]
    )

    if (

        pd.notna(rhr_baseline)

        and rhr_baseline != 0

        and pd.notna(rhr_current)

    ):

        rhr_increase_percent = (

            (
                rhr_current
                - rhr_baseline
            )

            / abs(rhr_baseline)

        ) * 100

        rhr_risk = np.clip(
            rhr_increase_percent,
            0,
            100
        )

    else:

        rhr_risk = 0

    # ========================================================
    # RESPIRATORY RISK
    # ========================================================

    resp_baseline = (
        latest["resp_personal_baseline"]
    )

    resp_current = (
        latest["respiratory_rate"]
    )

    if (

        pd.notna(resp_baseline)

        and resp_baseline != 0

        and pd.notna(resp_current)

    ):

        resp_deviation_percent = (

            (
                resp_current
                - resp_baseline
            )

            / abs(resp_baseline)

        ) * 100

        resp_risk = np.clip(
            abs(resp_deviation_percent),
            0,
            100
        )

    else:

        resp_risk = 0

    # ========================================================
    # STRAIN RISK
    # ========================================================

    current_strain = (
        latest["day_strain"]
    )

    avg_strain = (
        latest["day_strain_7d_avg"]
    )

    if (

        pd.notna(current_strain)

        and pd.notna(avg_strain)

        and avg_strain != 0

    ):

        strain_ratio = (
            current_strain
            / avg_strain
        )

        strain_risk = (

            np.clip(
                strain_ratio - 1,
                0,
                1
            )

            * 100

        )

    else:

        strain_risk = 0

    # ========================================================
    # ABSOLUTE RHR RISK
    # ========================================================

    if (

        pd.notna(rhr_current)

        and rhr_current > 100

    ):

        rhr_absolute_risk = (

            (
                (rhr_current - 100)
                / 30
            )

            * 100

        )

        rhr_absolute_risk = np.clip(
            rhr_absolute_risk,
            0,
            100
        )

    else:

        rhr_absolute_risk = 0

    # ========================================================
    # FINAL HEART RISK
    # ========================================================

    score = (

        0.35 * hrv_risk

        + 0.30 * rhr_risk

        + 0.15 * resp_risk

        + 0.10 * strain_risk

        + 0.10 * rhr_absolute_risk

    )

    score = round(

        float(
            np.clip(
                score,
                0,
                100
            )
        ),

        2

    )

    # ========================================================
    # CATEGORY
    # ========================================================

    if score < 30:

        category = "Low"

    elif score < 60:

        category = "Moderate"

    elif score < 80:

        category = "High"

    else:

        category = "Very High"

    return {

        "score": score,

        "category": category,

        "components": {

            "hrv_risk":
                round(
                    float(hrv_risk),
                    2
                ),

            "rhr_risk":
                round(
                    float(rhr_risk),
                    2
                ),

            "respiratory_risk":
                round(
                    float(resp_risk),
                    2
                ),

            "strain_risk":
                round(
                    float(strain_risk),
                    2
                ),

            "absolute_rhr_risk":
                round(
                    float(rhr_absolute_risk),
                    2
                )

        }

    }


# ============================================================
# FINAL AI HEALTH SCORE
# ============================================================

def calculate_final_ai_score(
    recovery,
    sleep_quality,
    stress_fatigue,
    heart_health
):

    if (

        recovery is None

        or sleep_quality is None

    ):

        return None

    # ========================================================
    # RECOVERY
    # ========================================================

    recovery_score = float(
        recovery
    )

    # ========================================================
    # SLEEP
    # ========================================================

    sleep_score = float(

        sleep_quality.get(
            "prediction",
            0
        )

        if isinstance(
            sleep_quality,
            dict
        )

        else sleep_quality

    )

    # ========================================================
    # STRESS
    # ========================================================

    stress_prediction = (

        stress_fatigue.get(
            "prediction",
            0
        )

        if isinstance(
            stress_fatigue,
            dict
        )

        else stress_fatigue

    )

    stress_score = (

        100

        if int(
            stress_prediction
        ) == 0

        else 0

    )

    # ========================================================
    # HEART
    # ========================================================

    heart_risk = (

        heart_health.get(
            "score",
            0
        )

        if heart_health

        else 0

    )

    heart_score = (

        100
        - float(heart_risk)

    )

    # ========================================================
    # WEIGHTED SCORE
    # ========================================================

    final_score = (

        0.35 * recovery_score

        + 0.25 * sleep_score

        + 0.20 * stress_score

        + 0.20 * heart_score

    )

    final_score = round(

        float(

            np.clip(
                final_score,
                0,
                100
            )

        ),

        2

    )

    # ========================================================
    # CATEGORY
    # ========================================================

    if final_score >= 80:

        category = "Excellent"

    elif final_score >= 65:

        category = "Good"

    elif final_score >= 50:

        category = "Moderate"

    else:

        category = "Needs Attention"

    return {

        "score": final_score,

        "category": category

    }


# ============================================================
# MAIN HEALTH PREDICTION
# ============================================================

async def predict_all_health(email: str):

    records = await get_health_history(
        email
    )

    if not records:
        return None

    # ========================================================
    # DATA PREPARATION
    # ========================================================

    df = prepare_health_dataframe(
        records
    )

    df = create_features(
        df
    )

    # ========================================================
    # ML PREDICTIONS
    # ========================================================

    recovery = predict_recovery(
        df
    )

    sleep_quality = predict_sleep_quality(
        df
    )

    stress_fatigue = predict_stress_fatigue(
        df
    )

    # ========================================================
    # HEART RISK
    # ========================================================

    heart_health = calculate_heart_health_risk(
        df
    )

    # ========================================================
    # EXPLAINABILITY
    # ========================================================

    explanations = generate_explanations(
        df
    )

    # ========================================================
    # FINAL SCORE
    # ========================================================

    final_ai_score = calculate_final_ai_score(

        recovery,

        sleep_quality,

        stress_fatigue,

        heart_health

    )

    # ========================================================
    # RESPONSE
    # ========================================================

    return {

        "recovery":
            recovery,

        "sleep_quality":
            sleep_quality,

        "stress_fatigue":
            stress_fatigue,

        "heart_health":
            heart_health,

        "final_ai_score":
            final_ai_score,

        "explainability":
            explanations

    }


# ============================================================
# LATEST HEALTH DATA
# ============================================================

async def get_latest_health(email: str):

    db = get_database()

    latest = await db.health_data.find_one(

        {
            "user_email": email
        },

        sort=[
            ("timestamp", -1)
        ]

    )

    return latest



def create_anomaly_features(df):
    df = df.copy()

    df = df.sort_values("timestamp").reset_index(drop=True)

    numeric_columns = [
        "hrv",
        "hrv_baseline",
        "resting_heart_rate",
        "rhr_baseline",
        "respiratory_rate",
        "skin_temp_deviation",
        "sleep_hours",
        "sleep_efficiency",
        "sleep_performance",
        "light_sleep_hours",
        "rem_sleep_hours",
        "deep_sleep_hours",
        "wake_ups",
        "time_to_fall_asleep_min",
        "recovery_score",
        "day_strain",
        "activity_strain",
        "activity_duration_min",
        "activity_calories",
        "calories_burned",
        "avg_heart_rate",
        "max_heart_rate"
    ]

    for col in numeric_columns:
        if col not in df.columns:
            df[col] = np.nan

    # Personal baseline deviations
    df["hrv_deviation"] = (
        df["hrv"] - df["hrv_baseline"]
    )

    df["rhr_deviation"] = (
        df["resting_heart_rate"] - df["rhr_baseline"]
    )

    # Personal strain baseline
    personal_strain_avg = (
        df["day_strain"]
        .shift(1)
        .expanding()
        .mean()
    )

    df["strain_deviation"] = (
        df["day_strain"] - personal_strain_avg
    )

    # Previous-day values
    df["previous_strain"] = (
        df["day_strain"].shift(1)
    )

    df["previous_sleep"] = (
        df["sleep_hours"].shift(1)
    )

    # 3-day and 7-day historical averages
    rolling_variables = [
        "hrv",
        "resting_heart_rate",
        "sleep_hours",
        "sleep_efficiency",
        "day_strain",
        "activity_strain",
        "recovery_score"
    ]

    for col in rolling_variables:

        df[f"{col}_3d_avg"] = (
            df[col]
            .shift(1)
            .rolling(3, min_periods=1)
            .mean()
        )

        df[f"{col}_7d_avg"] = (
            df[col]
            .shift(1)
            .rolling(7, min_periods=1)
            .mean()
        )

    # 7-day changes
    df["hrv_change_7d"] = (
        df["hrv"] -
        df["hrv"].shift(7)
    )

    df["rhr_change_7d"] = (
        df["resting_heart_rate"] -
        df["resting_heart_rate"].shift(7)
    )

    return df


def detect_anomaly(df):

    if df.empty:
        return None

    anomaly_df = create_anomaly_features(df)

    latest = anomaly_df.iloc[-1]

    features = ml_models.anomaly_features

    X = pd.DataFrame(
        [[latest.get(feature, np.nan) for feature in features]],
        columns=features
    )

    X = X.replace(
        [np.inf, -np.inf],
        np.nan
    )

    X_imputed = ml_models.anomaly_imputer.transform(X)

    X_scaled = ml_models.anomaly_scaler.transform(
        X_imputed
    )

    prediction = ml_models.anomaly_model.predict(
        X_scaled
    )[0]

    anomaly_score = (
        -ml_models.anomaly_model.score_samples(
            X_scaled
        )[0]
    )

    detected = prediction == -1

    return {
        "detected": bool(detected),
        "label": 1 if detected else 0,
        "score": round(float(anomaly_score), 4),
        "severity": "High" if detected else "Normal",
        "message": (
            "Unusual health pattern detected"
            if detected
            else
            "No unusual health pattern detected"
        )
    }