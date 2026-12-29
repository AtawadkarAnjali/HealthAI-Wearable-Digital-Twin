from fastapi import APIRouter, HTTPException
from app.database.connection import get_database


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/profile/{email}")
async def get_profile(email: str):

    db = get_database()

    user = await db.users.find_one(
        {"email": email},
        {"password": 0}
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user["_id"] = str(user["_id"])

    return user


@router.put("/profile/{email}")
async def update_profile(email: str, data: dict):

    db = get_database()

    update_data = {
        "name": data.get("name"),
        "age": data.get("age"),
        "gender": data.get("gender"),
        "height": data.get("height"),
        "weight": data.get("weight"),
        "blood_group": data.get("blood_group")
    }

    result = await db.users.update_one(
        {"email": email},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "message": "Profile Updated Successfully"
    }