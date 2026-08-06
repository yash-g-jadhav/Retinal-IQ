from datetime import datetime

datetime.now().isoformat()
def calculate_progression_risk(
    dr_grade,
    confidence,
    age,
    diabetes_duration,
    hba1c,
    hypertension,
    kidney,
    heart,
    cholesterol
):

    score = 0
    factors = []

    # DR Grade
    if dr_grade == "MODERATE":
        score += 4
        factors.append({
            "factor":"Moderate DR detected",
            "points":4
        })

    elif dr_grade == "MILD":
        score += 2
        factors.append({
            "factor": "Mild DR detected",
            "points": 2
        })

    # Confidence
    if confidence >= 90:
        score += 1

    # Diabetes Duration
    if diabetes_duration >= 15:
        score += 3
        factors.append({
            "factor": "Long duration of diabetes",
            "points": 3
        })

    elif diabetes_duration >= 10:
        score += 2
        factors.append({
            "factor": "Diabetes >10 years",
            "points": 2
        })

    elif diabetes_duration >= 5:
        score += 1

    # HbA1c
    if hba1c >= 9:
        score += 3
        factors.append({
            "factor": "Poor glycemic control",
            "points": 3
        })

    elif hba1c >= 8:
        score += 2
        factors.append({
            "factor": "Elevated HbA1c",
            "points": 2
        })

    elif hba1c >= 7:
        score += 1

    # Age
    if age >= 65:
        score += 1

    # Hypertension
    if hypertension:
        score += 1
        factors.append({
            "factor": "Hypertension",
            "points": 1
        })

    # Kidney Disease
    if kidney:
        score += 2
        factors.append({
            "factor": "Kidney disease",
            "points": 2
        })

    # Heart Disease
    if heart:
        score += 1
        factors.append({
            "factor": "Heart disease",
            "points": 1
        })

    # Cholesterol
    if cholesterol:
        score += 1
        factors.append({
            "factor": "High cholesterol",
            "points": 1
        })

    # -------------------------
    # Maximum Possible Score
    # -------------------------

    MAX_SCORE = 16
    probability = round((score / MAX_SCORE) * 100, 1)

    # -------------------------
    # Risk Level
    # -------------------------

    if score <= 3:
        level = "LOW"
        color = "green"

    elif score <= 7:
        level = "MEDIUM"
        color = "orange"

    else:
        level = "HIGH"
        color = "red"

    # -------------------------
    # Recommendation Engine
    # -------------------------

    if level == "LOW":

        recommendation = {
            "follow_up": "Annual retinal examination",
            "action": "Maintain good blood sugar control and continue your current diabetes management.",
            "priority": "Routine Monitoring"
        }

    elif level == "MEDIUM":

        recommendation = {
            "follow_up": "Retinal examination every 6 months",
            "action": "Improve glycemic control, monitor blood pressure regularly, and consult your physician for risk factor management.",
            "priority": "Medical Review Recommended"
        }

    else:

        recommendation = {
            "follow_up": "Immediate ophthalmology consultation",
            "action": "Schedule an ophthalmologist appointment as soon as possible. Frequent retinal monitoring and optimization of diabetes and cardiovascular risk factors are advised.",
            "priority": "Urgent Attention"
        }

    # -------------------------
    # Clinical Summary
    # -------------------------

    DR_NAMES = {
        "NODR": "No Diabetic Retinopathy",
        "MILD": "Mild Diabetic Retinopathy",
        "MODERATE": "Moderate Diabetic Retinopathy"
    }

    summary = (
        f"Retinal analysis indicates {DR_NAMES[dr_grade]}. "
        f"Based on the retinal findings and the patient's clinical profile, "
        f"the estimated risk of disease progression is {level}. "
        f"Major contributing factors include "
        f"{', '.join(f['factor'] for f in factors)}."
    )
    # -------------------------
    # Return
    # -------------------------

    return {
        "risk_level": level,
        "risk_score": {
            "value": score,
            "max": MAX_SCORE
        },
        "progression_risk": probability,
        "risk_color": color,
        "recommendation": recommendation,
        "clinical_summary": summary,
        "key_factors": factors
    }