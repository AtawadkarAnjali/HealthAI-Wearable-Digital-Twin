from fastapi import APIRouter
from datetime import datetime


from app.websocket_manager import websocket_clients
from fastapi import WebSocket


from app.database.connection import get_database
from app.schemas.health import HealthDataCreate


from app.digital_twin import update_digital_twin
from app.services.live_prediction_service import get_live_predictions

router = APIRouter(
    prefix="/health",
    tags=["Health Data"]
)


@router.post("/add")
async def add_health_data(data: HealthDataCreate):

    db = get_database()

    health_record = {
        "user_email": data.user_email,

        # Basic health
        "heart_rate": data.heart_rate,
        "steps": data.steps,
        "sleep_hours": data.sleep_hours,
        "calories": data.calories,

        # Physiological
        "hrv": data.hrv,
        "resting_heart_rate": data.resting_heart_rate,
        "respiratory_rate": data.respiratory_rate,
        "skin_temp_deviation": data.skin_temp_deviation,

        # Sleep
        "sleep_efficiency": data.sleep_efficiency,
        "sleep_performance": data.sleep_performance,
        "light_sleep_hours": data.light_sleep_hours,
        "rem_sleep_hours": data.rem_sleep_hours,
        "deep_sleep_hours": data.deep_sleep_hours,
        "wake_ups": data.wake_ups,
        "time_to_fall_asleep_min": data.time_to_fall_asleep_min,

        # Activity
        "day_strain": data.day_strain,
        "activity_strain": data.activity_strain,
        "activity_duration_min": data.activity_duration_min,
        "activity_calories": data.activity_calories,
        "calories_burned": data.calories_burned,
        "avg_heart_rate": data.avg_heart_rate,
        "max_heart_rate": data.max_heart_rate,

        # Personal information
        "age": data.age,
        "weight_kg": data.weight_kg,
        "height_cm": data.height_cm,

        # Recovery
        "recovery_score": data.recovery_score,

        # Baselines
        "hrv_baseline": data.hrv_baseline,
        "rhr_baseline": data.rhr_baseline,

        "timestamp": datetime.utcnow()
    }

    # Save to MongoDB
    result = await db.health_data.insert_one(health_record)

    # Convert MongoDB ObjectId to string
    health_record["_id"] = str(result.inserted_id)


    update_digital_twin(health_record)

    live_predictions = await get_live_predictions(data.user_email)


    # Send new data to connected WebSocket clients
    for websocket in websocket_clients:
        try:
            await websocket.send_json({
                "health_data": {
                **health_record,
                "timestamp": health_record["timestamp"].isoformat()
                },
                "predictions": live_predictions
                })
            print("Data sent through WebSocket")
        except Exception as e:
             print("WebSocket error:", e)

    return {
        "message": "Health data saved successfully",
        "id": str(result.inserted_id)
    }




@router.get("/all/{email}")
async def get_health_data(email: str):

    db = get_database()

    cursor = db.health_data.find(
        {"user_email": email}
    )

    records = []

    async for item in cursor:

        item["_id"] = str(
            item["_id"]
        )

        records.append(item)

    return records


@router.get("/trends/{email}")
async def get_health_trends(email: str):

    db = get_database()

    cursor = db.health_data.find(
        {"user_email": email}
    ).sort(
        "timestamp",
        1
    )

    records = []

    async for item in cursor:

        timestamp = item.get(
            "timestamp"
        )

        records.append({

            "date": (
                timestamp.strftime("%d %b")
                if timestamp
                else ""
            ),

            "heart_rate":
                item.get("heart_rate"),

            "steps":
                item.get("steps"),

            "sleep_hours":
                item.get("sleep_hours"),

            "calories":
                item.get("calories"),

            "hrv":
                item.get("hrv"),

            "resting_heart_rate":
                item.get(
                    "resting_heart_rate"
                ),

            "respiratory_rate":
                item.get(
                    "respiratory_rate"
                ),

            "day_strain":
                item.get(
                    "day_strain"
                ),

            "activity_strain":
                item.get(
                    "activity_strain"
                ),

            "recovery_score":
                item.get(
                    "recovery_score"
                )

        })

    return {
        "email": email,
        "trends": records
    }




@router.websocket("/ws/{email}")
async def health_websocket(websocket: WebSocket, email: str):
    await websocket.accept()
    websocket_clients.append(websocket)

    try:
        while True:
            await websocket.receive_text()
    except:
        if websocket in websocket_clients:
            websocket_clients.remove(websocket)