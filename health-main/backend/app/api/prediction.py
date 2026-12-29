from fastapi import APIRouter, HTTPException

from app.services.health_service import (
    get_health_history,
    prepare_health_dataframe,
    create_features,
    predict_recovery,
    predict_sleep_quality,
    predict_stress_fatigue,
    calculate_heart_health_risk,
    generate_explanations,
    calculate_final_ai_score,
    detect_anomaly,
     predict_next_day_recovery_lstm,
    to_python
)

router = APIRouter(
    prefix="/prediction",
    tags=["Prediction"]
)


@router.get("/{email}")
async def get_prediction(email: str):

    # ========================================================
    # GET HEALTH HISTORY
    # ========================================================

    records = await get_health_history(email)

    if not records:
        raise HTTPException(
            status_code=404,
            detail="No health data found for this user"
        )

    # ========================================================
    # PREPARE DATA
    # ========================================================

    df = prepare_health_dataframe(records)

    df = create_features(df)

    # ========================================================
    # PREDICTIONS
    # ========================================================

    recovery = predict_recovery(df)

    sleep_quality = predict_sleep_quality(df)

    stress_fatigue = predict_stress_fatigue(df)

    heart_health = calculate_heart_health_risk(df)

    anomaly = detect_anomaly(df)

    # ========================================================
    # EXPLAINABLE AI
    # ========================================================

    explainability = generate_explanations(df)

    # ========================================================
    # FINAL AI HEALTH SCORE
    # ========================================================

    final_ai_score = calculate_final_ai_score(
        recovery,
        sleep_quality,
        stress_fatigue,
        heart_health
    )

    # ========================================================
    # LATEST HEALTH DATA
    # ========================================================

    latest = df.iloc[-1]

    # ========================================================
    # RESPONSE
    # ========================================================

    return {

        "email": email,

        "health_data": {
            "heart_rate": to_python(latest.get("heart_rate")),
            "steps": to_python(latest.get("steps")),
            "sleep_hours": to_python(latest.get("sleep_hours")),
            "calories": to_python(latest.get("calories")),
            "hrv": to_python(latest.get("hrv")),
            "resting_heart_rate": to_python(latest.get(
                "resting_heart_rate"
            )),
            "respiratory_rate": to_python(latest.get(
                "respiratory_rate"
            )),
            "day_strain": to_python(latest.get(
                "day_strain"
            )),
            "activity_strain": to_python(latest.get(
                "activity_strain"
            ))
        },

        "predictions": {

            "recovery": recovery,

            "sleep_quality": sleep_quality,

            "stress_fatigue": stress_fatigue,

            "heart_health": heart_health,

            "final_ai_score": final_ai_score
        },

         "anomaly": anomaly,

        # ====================================================
        # XAI / SHAP
        # ====================================================

        "explainability": explainability
    }


@router.get("/recovery-forecast/{email}")
async def get_recovery_forecast(email: str):
    records = await get_health_history(email)

    if not records:
        raise HTTPException(
            status_code=404,
            detail="No health data found for this user"
        )

    df = prepare_health_dataframe(records)

    forecast = predict_next_day_recovery_lstm(df)

    if forecast is None:
        raise HTTPException(
            status_code=400,
            detail="Unable to generate recovery forecast"
        )

    return {
        "email": email,
        "forecast": forecast
    }