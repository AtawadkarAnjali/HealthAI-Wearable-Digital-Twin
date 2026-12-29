digital_twin = {}


def update_digital_twin(data):

    global digital_twin

    digital_twin = {
        "user_email": data.get("user_email"),
        "heart_rate": data.get("heart_rate"),
        "hrv": data.get("hrv"),
        "resting_heart_rate": data.get("resting_heart_rate"),
        "respiratory_rate": data.get("respiratory_rate"),
        "sleep_hours": data.get("sleep_hours"),
        "sleep_efficiency": data.get("sleep_efficiency"),
        "day_strain": data.get("day_strain"),
        "activity_strain": data.get("activity_strain"),
        "steps": data.get("steps"),
        "calories": data.get("calories"),
        "recovery_score": data.get("recovery_score"),
        "timestamp": data.get("timestamp")
    }

    return digital_twin


def get_digital_twin():
    return digital_twin