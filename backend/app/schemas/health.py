from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# ============================================================
# CREATE HEALTH DATA
# Used when frontend sends new health data
# ============================================================

class HealthDataCreate(BaseModel):

    user_email: str

    # Basic health
    heart_rate: Optional[float] = None
    steps: Optional[int] = None
    sleep_hours: Optional[float] = None
    calories: Optional[float] = None

    # Physiological
    hrv: Optional[float] = None
    resting_heart_rate: Optional[float] = None
    respiratory_rate: Optional[float] = None
    skin_temp_deviation: Optional[float] = None

    # Sleep
    sleep_efficiency: Optional[float] = None
    sleep_performance: Optional[float] = None
    light_sleep_hours: Optional[float] = None
    rem_sleep_hours: Optional[float] = None
    deep_sleep_hours: Optional[float] = None
    wake_ups: Optional[int] = None
    time_to_fall_asleep_min: Optional[float] = None

    # Activity
    day_strain: Optional[float] = None
    activity_strain: Optional[float] = None
    activity_duration_min: Optional[float] = None
    activity_calories: Optional[float] = None
    calories_burned: Optional[float] = None
    avg_heart_rate: Optional[float] = None
    max_heart_rate: Optional[float] = None

    # Personal information
    age: Optional[float] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None

    # Recovery
    recovery_score: Optional[float] = None

    # Personal baselines
    hrv_baseline: Optional[float] = None
    rhr_baseline: Optional[float] = None


# ============================================================
# HEALTH DATA
# Used when returning health data / prediction input
# ============================================================

class HealthData(BaseModel):

    user_email: str

    # Basic health
    heart_rate: Optional[float] = None
    steps: Optional[int] = None
    sleep_hours: Optional[float] = None
    calories: Optional[float] = None

    # Physiological
    hrv: Optional[float] = None
    resting_heart_rate: Optional[float] = None
    respiratory_rate: Optional[float] = None
    skin_temp_deviation: Optional[float] = None

    # Sleep
    sleep_efficiency: Optional[float] = None
    sleep_performance: Optional[float] = None
    light_sleep_hours: Optional[float] = None
    rem_sleep_hours: Optional[float] = None
    deep_sleep_hours: Optional[float] = None
    wake_ups: Optional[int] = None
    time_to_fall_asleep_min: Optional[float] = None

    # Activity
    day_strain: Optional[float] = None
    activity_strain: Optional[float] = None
    activity_duration_min: Optional[float] = None
    activity_calories: Optional[float] = None
    calories_burned: Optional[float] = None
    avg_heart_rate: Optional[float] = None
    max_heart_rate: Optional[float] = None

    # Personal information
    age: Optional[float] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None

    # Recovery
    recovery_score: Optional[float] = None

    # Personal baselines
    hrv_baseline: Optional[float] = None
    rhr_baseline: Optional[float] = None

    timestamp: datetime