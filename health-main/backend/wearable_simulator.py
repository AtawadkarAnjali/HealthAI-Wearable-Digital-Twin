import requests
import random
import time

API_URL = "http://127.0.0.1:8001/health/add"

USER_EMAIL = "health.demo2026@gmail.com"

age = 22
weight_kg = 60
height_cm = 165

hrv_baseline = 65
rhr_baseline = 62


def generate_health_data():

    sleep_hours = round(random.uniform(6.0, 9.0), 2)

    sleep_efficiency = round(random.uniform(80, 98), 2)

    sleep_performance = round(
        min(100, (sleep_hours / 8) * 100),
        2
    )

    deep_sleep = round(
        random.uniform(1.0, 2.0),
        2
    )

    rem_sleep = round(
        random.uniform(1.2, 2.2),
        2
    )

    light_sleep = round(
        max(0.5, sleep_hours - deep_sleep - rem_sleep),
        2
    )

    wake_ups = random.randint(0, 5)

    time_to_fall_asleep = random.randint(5, 30)

    resting_hr = random.randint(58, 70)

    heart_rate = random.randint(65, 95)

    hrv = round(
        random.uniform(50, 85),
        2
    )

    respiratory_rate = round(
        random.uniform(13, 19),
        2
    )

    skin_temp = round(
        random.uniform(-0.4, 0.4),
        2
    )

    steps = random.randint(
        4000,
        12000
    )

    day_strain = round(
        random.uniform(4, 18),
        2
    )

    activity_strain = round(
        random.uniform(3, 15),
        2
    )

    activity_duration = random.randint(
        20,
        120
    )

    avg_hr = random.randint(
        100,
        145
    )

    max_hr = random.randint(
        avg_hr + 10,
        min(190, avg_hr + 50)
    )

    activity_calories = random.randint(
        150,
        700
    )

    calories_burned = random.randint(
        1600,
        2800
    )

    calories = calories_burned

    recovery_score = round(
        (
            sleep_performance * 0.35
            + sleep_efficiency * 0.25
            + min(100, hrv / 85 * 100) * 0.25
            + max(
                0,
                100 - abs(resting_hr - rhr_baseline) * 5
            ) * 0.15
        ),
        2
    )

    recovery_score = max(
        0,
        min(100, recovery_score)
    )

    data = {

        "user_email": USER_EMAIL,

        "heart_rate": heart_rate,
        "steps": steps,
        "sleep_hours": sleep_hours,
        "calories": calories,

        "hrv": hrv,
        "resting_heart_rate": resting_hr,
        "respiratory_rate": respiratory_rate,
        "skin_temp_deviation": skin_temp,

        "sleep_efficiency": sleep_efficiency,
        "sleep_performance": sleep_performance,
        "light_sleep_hours": light_sleep,
        "rem_sleep_hours": rem_sleep,
        "deep_sleep_hours": deep_sleep,
        "wake_ups": wake_ups,
        "time_to_fall_asleep_min": time_to_fall_asleep,

        "day_strain": day_strain,
        "activity_strain": activity_strain,
        "activity_duration_min": activity_duration,
        "activity_calories": activity_calories,
        "calories_burned": calories_burned,
        "avg_heart_rate": avg_hr,
        "max_heart_rate": max_hr,

        "age": age,
        "weight_kg": weight_kg,
        "height_cm": height_cm,

        "recovery_score": recovery_score,

        "hrv_baseline": hrv_baseline,
        "rhr_baseline": rhr_baseline
    }

    return data


while True:

    data = generate_health_data()

    try:

        response = requests.post(
            API_URL,
            json=data,
            timeout=10
        )

        if response.status_code == 200:

            print("\nHealth data sent successfully!")

            print(
                f"HR: {data['heart_rate']} | "
                f"HRV: {data['hrv']} | "
                f"Sleep: {data['sleep_hours']}h | "
                f"Steps: {data['steps']} | "
                f"Recovery: {data['recovery_score']}"
            )

        else:

            print(
                "API Error:",
                response.status_code,
                response.text
            )

    except Exception as e:

        print(
            "Connection Error:",
            e
        )

    time.sleep(10)