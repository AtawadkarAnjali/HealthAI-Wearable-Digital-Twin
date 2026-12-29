from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict

from app.services.health_service import (
    get_health_history,
    prepare_health_dataframe,
    create_features,
    predict_recovery,
    predict_sleep_quality,
    predict_stress_fatigue,
)

router = APIRouter(
    prefix="/whatif",
    tags=["What-If Simulator"]
)


class WhatIfRequest(BaseModel):
    # e.g. {"sleep_hours": 8.5, "hrv": 65, "resting_heart_rate": 58, "day_strain": 12}
    overrides: Dict[str, float]


@router.post("/{email}")
async def whatif(email: str, payload: WhatIfRequest):

    # ========================================================
    # GET HEALTH HISTORY (same as /prediction)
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

    # ========================================================
    # APPLY WHAT-IF OVERRIDES TO THE LATEST DAY
    # This happens BEFORE create_features(), so rolling averages,
    # deviations and lag features are recomputed naturally around
    # the simulated value — not just a static override.
    # ========================================================

    last_idx = df.index[-1]

    for key, value in payload.overrides.items():
        if key in df.columns:
            df.loc[last_idx, key] = value

    df = create_features(df)

    # ========================================================
    # PREDICTIONS (identical calls to /prediction)
    # ========================================================

    recovery = predict_recovery(df)
    sleep_quality = predict_sleep_quality(df)
    stress_fatigue = predict_stress_fatigue(df)

    return {
        "email": email,
        "applied_overrides": payload.overrides,
        "predictions": {
            "recovery": recovery,
            "sleep_quality": sleep_quality,
            "stress_fatigue": stress_fatigue,
        }
    }