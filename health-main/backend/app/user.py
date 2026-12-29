import asyncio
from datetime import datetime, timedelta

from passlib.context import CryptContext

from app.database.connection import get_database


# ============================================================
# PASSWORD HASHING
# ============================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# ============================================================
# CREATE NEW USER + HEALTH DATA
# ============================================================

async def create_test_user():

    db = get_database()

    # ========================================================
    # NEW LOGIN DETAILS
    # ========================================================

    email = "test.user2026@gmail.com"
    password = "Test@1234"

    # ========================================================
    # CHECK USER
    # ========================================================

    existing_user = await db.users.find_one({
        "email": email
    })

    if existing_user:

        print("\nUser already exists.")
        print("Email:", email)
        print("Change the email in this file and run again.")

        return

    # ========================================================
    # HASH PASSWORD
    # ========================================================

    hashed_password = pwd_context.hash(password)

    # ========================================================
    # CREATE USER
    # ========================================================

    user = {
        "name": "Health Demo User",
        "email": email,
        "password": hashed_password,

        "age": 21,
        "gender": "Female",

        "height": 165,
        "weight": 55,

        "blood_group": "O+"
    }

    result = await db.users.insert_one(user)

    # ========================================================
    # PRINT USER DETAILS
    # ========================================================

    print("\n========================================")
    print("NEW USER CREATED")
    print("========================================")

    print("Email:", email)
    print("Password:", password)
    print("MongoDB ID:", result.inserted_id)

    print("========================================")

    # ========================================================
    # CREATE 7 DAYS OF DATA
    # ========================================================

    # Six days ago → today
    start_date = datetime.now() - timedelta(days=6)

    health_data = [

        # ----------------------------------------------------
        # MONDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=0),

            "day": "Mon",

            "heart_rate": 72,
            "steps": 6500,
            "sleep_hours": 7.2,
            "calories": 1850,

            "hrv": 52,

            "resting_heart_rate": 62,
            "respiratory_rate": 15.5,

            "day_strain": 8.2,
            "activity_strain": 6.5
        },

        # ----------------------------------------------------
        # TUESDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=1),

            "day": "Tue",

            "heart_rate": 76,
            "steps": 7200,
            "sleep_hours": 6.8,
            "calories": 1920,

            "hrv": 48,

            "resting_heart_rate": 64,
            "respiratory_rate": 15.8,

            "day_strain": 9.1,
            "activity_strain": 7.2
        },

        # ----------------------------------------------------
        # WEDNESDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=2),

            "day": "Wed",

            "heart_rate": 74,
            "steps": 8100,
            "sleep_hours": 7.5,
            "calories": 2010,

            "hrv": 55,

            "resting_heart_rate": 61,
            "respiratory_rate": 15.2,

            "day_strain": 7.8,
            "activity_strain": 6.1
        },

        # ----------------------------------------------------
        # THURSDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=3),

            "day": "Thu",

            "heart_rate": 79,
            "steps": 9000,
            "sleep_hours": 6.5,
            "calories": 2150,

            "hrv": 43,

            "resting_heart_rate": 68,
            "respiratory_rate": 16.4,

            "day_strain": 12.5,
            "activity_strain": 10.2
        },

        # ----------------------------------------------------
        # FRIDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=4),

            "day": "Fri",

            "heart_rate": 75,
            "steps": 7800,
            "sleep_hours": 7.8,
            "calories": 1980,

            "hrv": 57,

            "resting_heart_rate": 60,
            "respiratory_rate": 15.1,

            "day_strain": 7.2,
            "activity_strain": 5.8
        },

        # ----------------------------------------------------
        # SATURDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=5),

            "day": "Sat",

            "heart_rate": 77,
            "steps": 8500,
            "sleep_hours": 8.1,
            "calories": 2050,

            "hrv": 60,

            "resting_heart_rate": 59,
            "respiratory_rate": 14.9,

            "day_strain": 6.8,
            "activity_strain": 5.4
        },

        # ----------------------------------------------------
        # SUNDAY
        # ----------------------------------------------------

        {
            "user_email": email,
            "timestamp": start_date + timedelta(days=6),

            "day": "Sun",

            "heart_rate": 73,
            "steps": 7000,
            "sleep_hours": 7.6,
            "calories": 1900,

            "hrv": 56,

            "resting_heart_rate": 61,
            "respiratory_rate": 15.3,

            "day_strain": 7.5,
            "activity_strain": 6.0
        }
    ]

    # ========================================================
    # INSERT HEALTH DATA
    # ========================================================

    result = await db.health_data.insert_many(
        health_data
    )

    # ========================================================
    # PRINT RESULT
    # ========================================================

    print("========================================")
    print("HEALTH DATA CREATED")
    print("========================================")

    print("Records:", len(result.inserted_ids))
    print("Days: Mon - Sun")

    print("========================================")
    print("LOGIN DETAILS")
    print("========================================")

    print("Email:    ", email)
    print("Password: ", password)

    print("========================================")
    print("TIMESTAMP DATA: YES")
    print("CHART DATA: YES")
    print("PREDICTION DATA: YES")
    print("========================================")


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    asyncio.run(
        create_test_user()
    )