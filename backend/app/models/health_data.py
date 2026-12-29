from app.database.connection import get_database


async def get_latest_health(email: str):

    db = get_database()

    latest = await db.health_data.find_one(
        {"user_email": email},
        sort=[("timestamp", -1)]
    )

    return latest