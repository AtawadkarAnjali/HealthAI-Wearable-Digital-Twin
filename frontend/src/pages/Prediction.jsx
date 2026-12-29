import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getPrediction } from "../services/api";

function Prediction() {
  const [prediction, setPrediction] = useState(null);
  const [explainability, setExplainability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("recovery");

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const email = localStorage.getItem("email");

        if (!email) {
          console.error("No email found in localStorage");
          return;
        }

        const response = await getPrediction(email);

        console.log("Prediction API:", response.data);

        setPrediction(response.data.predictions);
        setExplainability(response.data.explainability);
      } catch (error) {
        console.error("Prediction error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPrediction();
  }, []);


  useEffect(() => {
  const email = localStorage.getItem("email");

  if (!email) return;

  const ws = new WebSocket(
    `ws://localhost:8001/health/ws/${email}`
  );

  ws.onopen = () => {
    console.log("Prediction WebSocket connected");
  };

  ws.onmessage = (event) => {
    const newData = JSON.parse(event.data);

    const predictions = newData.predictions;

    console.log("Prediction live update:", predictions);

    setPrediction(predictions);
    setExplainability(predictions?.explainability);
  };

  ws.onerror = (error) => {
    console.error("Prediction WebSocket error:", error);
  };

  ws.onclose = () => {
    console.log("Prediction WebSocket disconnected");
  };

  return () => {
    ws.close();
  };
}, []);




  // ============================================================
  // FEATURE NAME FORMATTER
  // ============================================================

  const formatFeatureName = (feature) => {
    if (!feature) return "";

    const specialNames = {
      hrv: "HRV",
      rhr: "Resting Heart Rate",
      heart_rate: "Heart Rate",
      respiratory_rate: "Respiratory Rate",
      day_strain: "Day Strain",
      activity_strain: "Activity Strain",
      sleep_hours: "Sleep Hours",
      sleep_efficiency: "Sleep Efficiency",
      calories_burned: "Calories Burned",
      activity_calories: "Activity Calories",
      activity_duration_min: "Activity Duration",
    };

    let formatted = feature;

    if (formatted.endsWith("_7d_avg")) {
      formatted = formatted.replace("_7d_avg", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `${formatted} (7-Day Average)`;
    }

    if (formatted.endsWith("_3d_avg")) {
      formatted = formatted.replace("_3d_avg", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `${formatted} (3-Day Average)`;
    }

    if (formatted.endsWith("_deviation_14d")) {
      formatted = formatted.replace("_deviation_14d", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `${formatted} Deviation (14 Days)`;
    }

    if (formatted.endsWith("_change_7d")) {
      formatted = formatted.replace("_change_7d", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `${formatted} Change (7 Days)`;
    }

    if (formatted.startsWith("previous_")) {
      formatted = formatted.replace("previous_", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `Previous ${formatted}`;
    }

    if (formatted.endsWith("_lag1")) {
      formatted = formatted.replace("_lag1", "");
      formatted =
        specialNames[formatted] ||
        formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
      return `${formatted} (Previous Day)`;
    }

    return formatted.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // ============================================================
  // FORMAT VALUE
  // ============================================================

  const formatValue = (value) => {
    if (value === null || value === undefined) return "--";
    const number = Number(value);
    if (Number.isNaN(number)) return "--";
    if (Number.isInteger(number)) return number.toString();
    return number.toFixed(2);
  };

  // ============================================================
  // XAI DATA
  // ============================================================

  const getActiveExplanation = () => {
    if (!explainability) return [];
    return explainability[activeTab] || [];
  };

  const activeExplanation = getActiveExplanation();

  const maxImpact =
    activeExplanation.length > 0
      ? Math.max(...activeExplanation.map((item) => Math.abs(Number(item.impact) || 0)))
      : 1;

  // ============================================================
  // TOP POSITIVE / NEGATIVE
  // ============================================================

  const positiveFeatures = activeExplanation.filter((item) => Number(item.impact) > 0);
  const negativeFeatures = activeExplanation.filter((item) => Number(item.impact) < 0);

  const strongestPositive =
    positiveFeatures.length > 0
      ? positiveFeatures.reduce((max, item) => (Number(item.impact) > Number(max.impact) ? item : max))
      : null;

  const strongestNegative =
    negativeFeatures.length > 0
      ? negativeFeatures.reduce((max, item) =>
          Math.abs(Number(item.impact)) > Math.abs(Number(max.impact)) ? item : max
        )
      : null;

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="flex bg-[#0A0A0F] min-h-screen">
        <Sidebar />
        <div className="flex-1 min-w-0 p-8 text-white">
          <h1 className="text-3xl font-bold mb-6">AI Prediction</h1>
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
            <p className="text-white/50 text-lg">Loading predictions...</p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // FINAL SCORE FROM BACKEND
  // ============================================================

  const finalHealthScore = prediction?.final_ai_score?.score ?? null;
  const finalCategory = prediction?.final_ai_score?.category ?? "--";

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="flex bg-[#0A0A0F] min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 p-8 text-white">
        {/* ==================================================
            HEADER
        ================================================== */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-300 uppercase tracking-wide">
            AI Health Analysis
          </p>
          <h1 className="text-3xl font-bold mt-1">AI Prediction</h1>
          <p className="text-white/50 mt-2">
            Personalized health insights generated from your recent health patterns.
          </p>
        </div>

        {/* ==================================================
            FINAL AI SCORE
        ================================================== */}
        <div className="relative overflow-hidden bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/20 rounded-3xl p-8 mb-8">
          <div className="absolute -right-10 -top-16 w-52 h-52 rounded-full bg-cyan-400/10" />
          <div className="absolute right-20 -bottom-20 w-40 h-40 rounded-full bg-purple-400/10" />

          <div className="relative flex items-center justify-between flex-wrap gap-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center text-xl">
                  ✨
                </div>
                <div>
                  <p className="text-white/60 text-sm font-medium">Overall AI Health Score</p>
                  <h2 className="text-2xl font-bold">{finalCategory}</h2>
                </div>
              </div>

              <p className="text-white/50 mt-5 max-w-xl text-sm">
                Your score combines recovery, sleep quality, stress/fatigue and heart health indicators.
              </p>
            </div>

            <div className="text-center">
              <div className="text-6xl font-bold bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
                {finalHealthScore !== null ? Number(finalHealthScore).toFixed(0) : "--"}
              </div>
              <div className="text-white/40 text-lg">/ 100</div>
            </div>
          </div>
        </div>

        {/* ==================================================
            PREDICTION CARDS
        ================================================== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* RECOVERY */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center text-xl">
                ❤️
              </div>
              <span className="text-xs font-semibold text-white/30">AI MODEL</span>
            </div>

            <p className="text-white/50 mt-5 font-medium text-sm">Recovery Score</p>

            <div className="flex items-end gap-2 mt-1">
              <p className="text-4xl font-bold text-emerald-400">
                {prediction?.recovery != null ? Number(prediction.recovery).toFixed(2) : "--"}
              </p>
              <span className="text-white/30 mb-1">/100</span>
            </div>

            <div className="w-full h-2 bg-white/[0.06] rounded-full mt-4">
              <div
                className="h-2 bg-emerald-400 rounded-full"
                style={{ width: `${Math.min(Number(prediction?.recovery) || 0, 100)}%` }}
              />
            </div>
          </div>

          {/* SLEEP */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-purple-400/10 flex items-center justify-center text-xl">
                🌙
              </div>
              <span className="text-xs font-semibold text-white/30">AI MODEL</span>
            </div>

            <p className="text-white/50 mt-5 font-medium text-sm">Sleep Quality</p>

            <div className="flex items-end gap-2 mt-1">
              <p className="text-4xl font-bold text-purple-300">
                {prediction?.sleep_quality?.prediction != null
                  ? Number(prediction.sleep_quality.prediction).toFixed(2)
                  : "--"}
              </p>
              <span className="text-white/30 mb-1">/100</span>
            </div>

            <div className="w-full h-2 bg-white/[0.06] rounded-full mt-4">
              <div
                className="h-2 bg-purple-400 rounded-full"
                style={{
                  width: `${Math.min(Number(prediction?.sleep_quality?.prediction) || 0, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* STRESS */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition">
            <div className="flex items-center justify-between">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${
                  prediction?.stress_fatigue?.prediction === 1 ? "bg-red-400/10" : "bg-emerald-400/10"
                }`}
              >
                🧠
              </div>
              <span className="text-xs font-semibold text-white/30">AI MODEL</span>
            </div>

            <p className="text-white/50 mt-5 font-medium text-sm">Stress / Fatigue</p>

            <p
              className={`text-3xl font-bold mt-2 ${
                prediction?.stress_fatigue?.prediction === 1 ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {prediction?.stress_fatigue?.prediction === 1
                ? "High"
                : prediction?.stress_fatigue?.prediction === 0
                ? "Low"
                : "--"}
            </p>

            {prediction?.stress_fatigue?.confidence != null && (
              <p className="text-sm text-white/40 mt-4">
                Confidence{" "}
                <span className="font-semibold text-white/70">
                  {prediction.stress_fatigue.confidence}%
                </span>
              </p>
            )}
          </div>

          {/* HEART */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-rose-400/10 flex items-center justify-center text-xl">
                💓
              </div>
              <span className="text-xs font-semibold text-white/30">RISK</span>
            </div>

            <p className="text-white/50 mt-5 font-medium text-sm">Heart Health Risk</p>

            <div className="flex items-end gap-2 mt-1">
              <p className="text-4xl font-bold text-rose-400">
                {prediction?.heart_health?.score != null
                  ? Number(prediction.heart_health.score).toFixed(2)
                  : "--"}
              </p>
              <span className="text-white/30 mb-1">/100</span>
            </div>

            <p
              className={`mt-3 font-semibold text-sm ${
                prediction?.heart_health?.category === "Low"
                  ? "text-emerald-400"
                  : prediction?.heart_health?.category === "Moderate"
                  ? "text-yellow-400"
                  : "text-red-400"
              }`}
            >
              {prediction?.heart_health?.category ?? "--"}
            </p>
          </div>
        </div>

        {/* ==================================================
            XAI SECTION
        ================================================== */}
        <div className="bg-white/[0.03] border border-white/10 rounded-3xl overflow-hidden">
          {/* XAI HEADER */}
          <div className="p-7 border-b border-white/10">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-cyan-400/10 flex items-center justify-center text-xl">
                  🧠
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Why did the AI predict this?</h2>
                  <p className="text-white/50 text-sm mt-1">Top factors influencing your prediction</p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-white/50">Increased prediction</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="text-white/50">Decreased prediction</span>
                </div>
              </div>
            </div>

            {/* TABS */}
            <div className="flex gap-2 mt-7 bg-white/[0.04] p-1 rounded-xl w-fit">
              {[
                { id: "recovery", label: "Recovery", icon: "❤️" },
                { id: "sleep", label: "Sleep Quality", icon: "🌙" },
                { id: "stress", label: "Stress / Fatigue", icon: "🧠" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-cyan-400 to-purple-500 text-black"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* XAI SUMMARY */}
          {activeExplanation.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-7 pb-2">
              {/* POSITIVE */}
              <div className="rounded-2xl bg-emerald-400/[0.06] border border-emerald-400/20 p-5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-emerald-400/15 flex items-center justify-center text-emerald-300">
                    ↑
                  </span>
                  <div>
                    <p className="text-sm text-emerald-300 font-semibold">Strongest positive factor</p>
                    {strongestPositive && (
                      <p className="font-bold text-white mt-1">
                        {formatFeatureName(strongestPositive.feature)}
                      </p>
                    )}
                  </div>
                </div>

                {strongestPositive && (
                  <p className="text-sm text-emerald-300 mt-3">
                    Contribution{" "}
                    <span className="font-bold">+{Number(strongestPositive.impact).toFixed(2)}</span>
                  </p>
                )}
              </div>

              {/* NEGATIVE */}
              <div className="rounded-2xl bg-rose-400/[0.06] border border-rose-400/20 p-5">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-rose-400/15 flex items-center justify-center text-rose-300">
                    ↓
                  </span>
                  <div>
                    <p className="text-sm text-rose-300 font-semibold">Strongest negative factor</p>
                    {strongestNegative && (
                      <p className="font-bold text-white mt-1">
                        {formatFeatureName(strongestNegative.feature)}
                      </p>
                    )}
                  </div>
                </div>

                {strongestNegative && (
                  <p className="text-sm text-rose-300 mt-3">
                    Contribution{" "}
                    <span className="font-bold">{Number(strongestNegative.impact).toFixed(2)}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* FEATURE CONTRIBUTIONS */}
          <div className="p-7">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
              <div>
                <h3 className="font-bold text-lg">Top contributing factors</h3>
                <p className="text-sm text-white/40 mt-1">Based on SHAP explainability analysis</p>
              </div>
              <span className="text-xs font-semibold text-white/40 bg-white/[0.06] px-3 py-2 rounded-lg">
                TOP {activeExplanation.length}
              </span>
            </div>

            <div className="space-y-5">
              {activeExplanation.map((item, index) => {
                const impact = Number(item.impact) || 0;
                const magnitude = Math.abs(impact);
                const percentage = maxImpact > 0 ? (magnitude / maxImpact) * 100 : 0;
                const positive = impact >= 0;

                return (
                  <div key={`${item.feature}-${index}`} className="group">
                    {/* FEATURE HEADER */}
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-white/30 w-5">{index + 1}</span>
                        <div>
                          <p className="font-semibold text-white/80 group-hover:text-cyan-300 transition">
                            {formatFeatureName(item.feature)}
                          </p>
                          <p className="text-xs text-white/40 mt-0.5">
                            Current value:{" "}
                            <span className="font-medium text-white/60">{formatValue(item.value)}</span>
                          </p>
                        </div>
                      </div>

                      <div className={`text-sm font-bold ${positive ? "text-emerald-400" : "text-rose-400"}`}>
                        {positive ? "+" : ""}
                        {impact.toFixed(2)}
                      </div>
                    </div>

                    {/* BAR */}
                    <div className="ml-8 flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            positive ? "bg-emerald-400" : "bg-rose-400"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* EMPTY STATE */}
            {activeExplanation.length === 0 && (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">🧠</div>
                <p className="font-semibold text-white/70">No explanation available</p>
                <p className="text-sm text-white/40 mt-1">
                  SHAP information is not available for this prediction.
                </p>
              </div>
            )}
          </div>

          {/* XAI INFO */}
          <div className="border-t border-white/10 bg-white/[0.02] px-7 py-5">
            <div className="flex gap-3">
              <span className="text-cyan-300 text-lg">ℹ️</span>
              <div>
                <p className="text-sm font-semibold text-white/80">How to read this analysis</p>
                <p className="text-xs text-white/40 mt-1 leading-relaxed">
                  SHAP values show how each health feature influenced the AI prediction. Positive values
                  pushed the prediction higher, while negative values pushed it lower. Larger values
                  indicate stronger influence.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Prediction;