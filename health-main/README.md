# Health AI: Personalized Biometric Intelligence & Preventive Wellness Platform

An end-to-end predictive health analytics platform that transforms multimodal wearable and biometric data (HRV, resting heart rate, sleep metrics, cardiovascular strain) into personalized, actionable health insights.

Powered by **XGBoost**, **Deep Learning (LSTM)**, **Isolation Forest**, **SHAP (Explainable AI)**, and a real-time **What-If Simulation Engine**.

---

## 🌟 Key Features

- **Personalized Recovery Score (XGBoost Regressor):** Estimates daily recovery capacity (0–100 scale) using physiological baselines and acute/chronic strain ratios.
- **Sleep Quality Prediction (XGBoost Regressor):** Leakage-free model predicting restorative sleep indices based on sleep architecture and circadian indicators.
- **Stress & Fatigue Classification (XGBoost Classifier):** Detects acute fatigue states and flags overtraining risk.
- **Next-Day Recovery Forecast (Deep Learning LSTM):** Recurrent neural network forecasting future recovery trajectories to proactively prevent exhaustion.
- **Cardiovascular Health & Anomaly Detection (Isolation Forest):** Flags abnormal physiological deviations and stratifies heart health risk.
- **Explainable AI (SHAP TreeExplainer):** Provides transparent, feature-level attribution explaining the exact biological drivers behind each prediction.
- **Interactive "What-If" Counterfactual Simulator:** Allows users to adjust behavioral inputs (sleep duration, activity strain, etc.) to simulate health impacts in real time.
- **Unified AI Health Score:** Composite index synthesizing multi-factor physiological well-being.

---

## 🛠️ Architecture & Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, React Router v7
- **Backend:** FastAPI (Python 3), Pydantic v2, JWT Authentication (`python-jose`, `bcrypt`)
- **Database:** MongoDB (Asynchronous via Motor & PyMongo)
- **Machine Learning:** XGBoost, Scikit-learn, TensorFlow / Keras, SHAP, Joblib, Pandas, NumPy

---

## 📁 Repository Structure

```text
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI route controllers (auth, dashboard, prediction, whatif)
│   │   ├── core/            # Configuration & security settings
│   │   ├── database/        # Async MongoDB connection
│   │   ├── models/          # Pydantic data schemas
│   │   └── services/        # ML inference, feature engineering, and SHAP explainability
│   ├── ml_models/           # Trained ML models, scalers, imputers, and feature lists
│   ├── requirements.txt     # Python backend dependencies
│   └── .env.example         # Environment variables template
│
├── frontend/
│   ├── src/
│   │   ├── components/      # UI components and navigation
│   │   ├── pages/           # Dashboard, Prediction, What-If, Profile, Auth
│   │   ├── App.jsx          # App routing
│   │   └── main.jsx         # Frontend entrypoint
│   ├── package.json         # Node.js dependencies
│   └── vite.config.js       # Vite build configuration
│
├── .gitignore               # Root git ignore rules
└── README.md                # Project documentation
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Python:** 3.10+ (Recommended Python 3.11 or 3.12)
- **Node.js:** 18+ & npm
- **MongoDB:** Local MongoDB instance or MongoDB Atlas URI

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT Secret Key

# Run backend server
uvicorn app.main:app --reload --port 8000
```
Backend API will be running at `http://localhost:8000`. Interactive Swagger docs are available at `http://localhost:8000/docs`.

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Frontend will be running at `http://localhost:5173`.

---

## 🧪 Machine Learning Pipeline

- **45 Engineered Physiological Features:** Rolling 3-day and 7-day moving averages, baseline deviations, and circadian metrics.
- **GroupKFold Validation:** Split by user ID to prevent data leakage and ensure generalizability across different individuals.
- **Dynamic Simulation:** The What-If engine updates sequential rolling averages and deviations to produce physiologically realistic scenario predictions.

---

## 📄 License
This project is developed for academic and research purposes.
