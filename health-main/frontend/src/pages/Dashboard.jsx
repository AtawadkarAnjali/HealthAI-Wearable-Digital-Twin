import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";

import { getDashboard, getHealthTrends,getRecoveryForecast } from "../services/api";

import {
  HeartPulse,
  Footprints,
  Bed,
  Flame,
  Sparkles,
  Search,
  Bell,
  UserCircle,
  AlertTriangle,
} from "lucide-react";


function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [recoveryForecast, setRecoveryForecast] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const email = localStorage.getItem("email");

        if (!email) {
          console.error("No email found");
          return;
        }

        const response = await getDashboard(email);
        setDashboard(response.data);

        const trendResponse = await getHealthTrends(email);
        setTrendData(trendResponse.data.trends || []);
        const forecastResponse = await getRecoveryForecast(email);
setRecoveryForecast(forecastResponse.data.forecast);
      } catch (error) {
        console.error("Dashboard error:", error);
      }
    };

    fetchDashboard();
  }, []);



  useEffect(() => {
  const email = localStorage.getItem("email");

  if (!email) return;

  const ws = new WebSocket(
    `ws://localhost:8001/health/ws/${email}`
  );

  ws.onopen = () => {
    console.log("WebSocket connected");
  };

  ws.onmessage = (event) => {
  const newData = JSON.parse(event.data);

  
  const health = newData.health_data;
  const predictions = newData.predictions;


  console.log("New health data:", newData);
  console.log("ANOMALY UPDATED:", predictions?.anomaly);
  console.log("FORECAST:", predictions?.next_day_recovery_forecast);

  setDashboard((prev) => ({
    ...prev,

    // Live health data
    heart_rate: health.heart_rate,
    steps: health.steps,
    sleep_hours: health.sleep_hours,
    calories: health.calories,
    hrv: health.hrv,
    resting_heart_rate: health.resting_heart_rate,
    day_strain: health.day_strain,
    activity_strain: health.activity_strain,

    // Live AI predictions
    recovery: predictions?.recovery,
    sleep_quality: predictions?.sleep_quality,
    stress_fatigue: predictions?.stress_fatigue,
    heart_health: predictions?.heart_health,
    final_ai_score: predictions?.final_ai_score,

    // Anomaly
    anomaly: predictions?.anomaly,
   explainability: predictions?.explainability,
  }));
  


  if (predictions?.next_day_recovery_forecast) {
  setRecoveryForecast(predictions.next_day_recovery_forecast);
}


  setTrendData((prev) => [
    ...prev,
    {
      date: new Date(health.timestamp).toLocaleTimeString(),
      heart_rate: health.heart_rate,
      sleep_hours: health.sleep_hours,
    },
  ]);
};

  ws.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  ws.onclose = () => {
    console.log("WebSocket disconnected");
  };

  return () => {
    ws.close();
  };
}, []);




  const email = localStorage.getItem("email") || "";
  const name = email.split("@")[0] || "User";
  const displayName = name.charAt(0).toUpperCase() + name.slice(1);

  return (
    <div className="flex bg-[#0A0A0F] min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 p-8 text-white">
        {/* ================= NAVBAR (inline, same file) ================= */}
        <div className="flex items-center justify-between bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-3 mb-8">
          <div className="flex items-center gap-3 text-white/40 flex-1 max-w-md">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search..."
              className="w-full bg-transparent outline-none text-sm text-white placeholder:text-white/30"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="text-white/50 hover:text-white transition">
              <Bell size={18} />
            </button>

            <div className="flex items-center gap-2">
              <UserCircle size={30} className="text-cyan-300" />
              <div className="leading-tight">
                <div className="text-sm font-semibold capitalize">{displayName}</div>
                <div className="text-xs text-white/40">Premium User</div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= HEALTH CARDS ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <HealthCard
            title="Heart Rate"
            value={dashboard?.heart_rate ?? "--"}
            unit="BPM"
            icon={<HeartPulse size={20} />}
            iconColor="text-red-400"
            glow="rgba(248,113,113,0.15)"
          />

          <HealthCard
            title="Steps"
            value={dashboard?.steps ?? "--"}
            unit="Steps"
            icon={<Footprints size={20} />}
            iconColor="text-cyan-300"
            glow="rgba(34,211,238,0.15)"
          />

          <HealthCard
            title="Sleep"
            value={dashboard?.sleep_hours ?? "--"}
            unit="Hours"
            icon={<Bed size={20} />}
            iconColor="text-purple-300"
            glow="rgba(168,85,247,0.15)"
          />

          <HealthCard
            title="Calories"
            value={dashboard?.calories ?? "--"}
            unit="Kcal"
            icon={<Flame size={20} />}
            iconColor="text-orange-400"
            glow="rgba(251,146,60,0.15)"
          />
        </div>

        {/* ================= TREND CHARTS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <TrendCard
            title="Heart Rate Trend"
            data={trendData}
            dataKey="heart_rate"
            color="#F87171"
          />

          <TrendCard
            title="Sleep Trend"
            data={trendData}
            dataKey="sleep_hours"
            color="#C084FC"
          />
        </div>

                {/* ================= ANOMALY DETECTION ================= */}
        <div className="mt-8 bg-white/[0.03] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  dashboard?.anomaly?.detected
                    ? "bg-red-500/10 text-red-400"
                    : "bg-emerald-500/10 text-emerald-400"
                }`}
              >
                <AlertTriangle size={20} />
              </div>

              <div>
                <div className="font-medium">
                  Anomaly Detection
                </div>

                <div className="text-sm text-white/40">
                  AI-based health pattern monitoring
                </div>
              </div>
            </div>

            <div
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                dashboard?.anomaly?.detected
                  ? "bg-red-500/10 text-red-400"
                  : "bg-emerald-500/10 text-emerald-400"
              }`}
            >
              {dashboard?.anomaly?.severity ?? "--"}
            </div>

          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">

            <div className="bg-white/[0.03] rounded-xl p-4">
              <div className="text-xs text-white/40">
                Status
              </div>

              <div className="mt-1 text-sm font-medium">
                {dashboard?.anomaly?.detected
                  ? "Unusual Pattern"
                  : "Normal Pattern"}
              </div>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4">
              <div className="text-xs text-white/40">
                Anomaly Score
              </div>

              <div className="mt-1 text-sm font-medium">
                {dashboard?.anomaly?.score ?? "--"}
              </div>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4">
              <div className="text-xs text-white/40">
                Detection
              </div>

              <div className="mt-1 text-sm font-medium">
                {dashboard?.anomaly?.detected
                  ? "Anomaly Detected"
                  : "No Anomaly"}
              </div>
            </div>

          </div>

          <p className="mt-5 text-sm text-white/50">
            {dashboard?.anomaly?.message ??
              "Anomaly information will appear once your data is analyzed."}
          </p>
        </div>

        

        {/* ================= AI RECOMMENDATION ================= */}
        <div className="mt-8 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-400/20 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={18} className="text-cyan-300" />
            <span className="font-medium">AI Recommendation</span>
          </div>
          {recoveryForecast ? (
  <div>
    <div className="text-xs text-white/40 mb-2">
      Next-Day Recovery Forecast
    </div>

    <div className="flex items-baseline gap-3">
      <span className="text-3xl font-semibold">
        {Number(recoveryForecast.prediction).toFixed(2)}
      </span>

      <span className="text-cyan-300 font-medium">
        {recoveryForecast.category}
      </span>
    </div>

    <p className="text-sm text-white/60 leading-relaxed mt-3">
      {recoveryForecast.message}
    </p>
  </div>
) : (
  <p className="text-sm text-white/60 leading-relaxed">
    Your recovery forecast will appear once your data syncs.
  </p>
)}
        </div>
      </div>
    </div>
  );
}

function recommendationText(status) {
  const map = {
    good: "Your signals look steady. Keep up your current routine.",
    alert: "Some signals are drifting from your baseline — consider prioritizing rest and hydration today.",
    moderate: "Recovery is average. A lighter training load today may help.",
  };
  return map[status] || `Status: ${status}`;
}

function HealthCard({ title, value, unit, icon, iconColor, glow }) {
  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-white/20 transition">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-white/50">{title}</span>
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconColor}`}
          style={{ backgroundColor: glow }}
        >
          {icon}
        </div>
      </div>
      <div className="text-2xl font-semibold">
        {value} <span className="text-sm font-normal text-white/40">{unit}</span>
      </div>
    </div>
  );
}

function TrendCard({ title, data, dataKey, color }) {
  const values = data.map((d) => Number(d[dataKey])).filter((v) => !isNaN(v));
  const labels = data.map((d) => d.date || "");
  const hasData = values.length > 1;
  const max = hasData ? Math.max(...values) : 1;
  const min = hasData ? Math.min(...values) : 0;
  const w = 400;
  const h = 160;

  const points = hasData
    ? values.map((v, i) => ({
        x: (i / (values.length - 1)) * w,
        y: h - ((v - min) / (max - min || 1)) * (h - 20) - 10,
      }))
    : [];

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = hasData
    ? `${path} L${points[points.length - 1].x},${h} L0,${h} Z`
    : "";

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <div className="text-sm font-medium mb-4">{title}</div>
      {hasData ? (
        <>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40">
            <defs>
              <linearGradient id={`fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.25" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill={`url(#fill-${dataKey})`} stroke="none" />
            <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="3" fill={color} />
            ))}
          </svg>
          <div className="flex justify-between text-[10px] text-white/30 mt-2">
            {labels.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        </>
      ) : (
        <div className="h-40 flex items-center justify-center text-sm text-white/30">
          Not enough data yet
        </div>
      )}
    </div>
  );
}

export default Dashboard;