from fastapi import APIRouter, HTTPException

from app.services.health_service import (
    get_latest_health,
    get_health_history,
    prepare_health_dataframe,
    create_features,
    detect_anomaly
)

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/{email}")
async def dashboard(email: str):

    health = await get_latest_health(email)

    if not health:
        raise HTTPException(
            status_code=404,
            detail="No Health Data Found"
        )

    records = await get_health_history(email)

    if records:
        df = prepare_health_dataframe(records)
        df = create_features(df)
        anomaly = detect_anomaly(df)
    else:
        anomaly = None

    return {
        "heart_rate": health["heart_rate"],
        "steps": health["steps"],
        "sleep_hours": health["sleep_hours"],
        "calories": health["calories"],
        "status": "Healthy",
        "anomaly": anomaly
    }