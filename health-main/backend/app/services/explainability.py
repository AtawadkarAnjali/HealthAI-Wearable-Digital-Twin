import shap
import numpy as np


# ============================================================
# GENERIC SHAP EXPLANATION
# ============================================================

def _explain(model, X, features):

    explainer = shap.TreeExplainer(model)

    shap_values = explainer.shap_values(X)

    # ========================================================
    # HANDLE DIFFERENT SHAP OUTPUT FORMATS
    # ========================================================

    if isinstance(shap_values, list):

        # Classification
        values = np.asarray(shap_values[-1])

        if values.ndim == 2:
            values = values[0]

        else:
            values = values.flatten()

    else:

        values = np.asarray(shap_values)

        if values.ndim == 3:

            # Shape:
            # samples x features x classes

            values = values[0, :, -1]

        elif values.ndim == 2:

            # Shape:
            # samples x features

            values = values[0]

        elif values.ndim == 1:

            values = values

        else:

            values = values.flatten()

    # ========================================================
    # CONVERT X TO NUMPY
    # ========================================================

    X_array = np.asarray(X)

    if X_array.ndim == 1:
        X_array = X_array.reshape(1, -1)

    feature_values = X_array[0]

    # ========================================================
    # SAFETY CHECK
    # ========================================================

    min_length = min(
        len(features),
        len(feature_values),
        len(values)
    )

    explanations = []

    # ========================================================
    # CREATE EXPLANATIONS
    # ========================================================

    for i in range(min_length):

        feature = features[i]

        value = feature_values[i]

        impact = values[i]

        # Feature value
        try:

            if np.isfinite(value):

                clean_value = float(value)

            else:

                clean_value = None

        except Exception:

            clean_value = None

        # SHAP impact
        try:

            clean_impact = float(impact)

        except Exception:

            clean_impact = 0.0

        explanations.append({

            "feature": str(feature),

            "value": clean_value,

            "impact": clean_impact

        })

    # ========================================================
    # SORT BY ABSOLUTE IMPACT
    # ========================================================

    explanations.sort(
        key=lambda x: abs(x["impact"]),
        reverse=True
    )

    # ========================================================
    # TOP 10 FEATURES
    # ========================================================

    return explanations[:10]


# ============================================================
# RECOVERY
# ============================================================

def explain_recovery(
    X,
    model,
    features
):

    return _explain(
        model,
        X,
        features
    )


# ============================================================
# SLEEP
# ============================================================

def explain_sleep(
    X,
    model,
    features
):

    return _explain(
        model,
        X,
        features
    )


# ============================================================
# STRESS / FATIGUE
# ============================================================

def explain_stress(
    X,
    model,
    features
):

    return _explain(
        model,
        X,
        features
    )