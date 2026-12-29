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
    predict_next_day_recovery_lstm
)


async def get_live_predictions(email):

    records = await get_health_history(email)

    if not records:
        return None

    # Prepare data for normal predictions
    df = prepare_health_dataframe(records)

    # Create features for ML models
    df = create_features(df)

    # Normal health predictions
    recovery = predict_recovery(df)

    sleep_quality = predict_sleep_quality(df)

    stress_fatigue = predict_stress_fatigue(df)

    heart_health = calculate_heart_health_risk(df)

    # Anomaly detection
    anomaly = detect_anomaly(df)

    # Explainability
    explainability = generate_explanations(df)

    # Final AI Health Score
    final_ai_score = calculate_final_ai_score(
        recovery,
        sleep_quality,
        stress_fatigue,
        heart_health
    )

    # --------------------------------------------------
    # LSTM NEXT-DAY RECOVERY FORECAST
    # --------------------------------------------------

    next_day_recovery_forecast = None

    # LSTM needs at least 7 records
    if len(records) >= 7:

        forecast_df = prepare_health_dataframe(records)

        next_day_recovery_forecast = predict_next_day_recovery_lstm(
            forecast_df
        )

    # --------------------------------------------------

    return {
        "recovery": recovery,
        "sleep_quality": sleep_quality,
        "stress_fatigue": stress_fatigue,
        "heart_health": heart_health,
        "final_ai_score": final_ai_score,
        "anomaly": anomaly,
        "explainability": explainability,
        "next_day_recovery_forecast": next_day_recovery_forecast
    }