import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import WhatIfSimulator from "../components/WhatIfSimulator";
import { getDashboard, getPrediction } from "../services/api";

function WhatIf() {
  const email = localStorage.getItem("email");
  const [baseline, setBaseline] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBaseline = async () => {
      try {
        const dashboardRes = await getDashboard(email);
        const predictionRes = await getPrediction(email);

        setBaseline({
          sleep_hours: dashboardRes.data?.sleep_hours,
          hrv: dashboardRes.data?.hrv,
          resting_heart_rate: dashboardRes.data?.heart_rate,
          day_strain: dashboardRes.data?.day_strain,
          recovery: predictionRes.data?.predictions?.recovery,
          sleep_quality: predictionRes.data?.predictions?.sleep_quality?.prediction,
        });
      } catch (err) {
        console.error("What-if baseline load error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (email) loadBaseline();
  }, [email]);

  return (
    <div className="flex bg-[#0A0A0F] min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 p-8 text-white">
        <div className="mb-8">
          <p className="text-sm font-semibold text-cyan-300 uppercase tracking-wide">
            Interactive simulation
          </p>
          <h1 className="text-3xl font-bold mt-1">What If?</h1>
          <p className="text-white/50 mt-2 max-w-xl">
            Adjust today's signals and see how your Recovery, Sleep and Stress
            predictions would change — powered by your actual trained model.
          </p>
        </div>

        {loading ? (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-white/50">
            Loading your baseline...
          </div>
        ) : (
          <div className="max-w-xl">
            <WhatIfSimulator email={email} baseline={baseline} />
          </div>
        )}
      </div>
    </div>
  );
}

export default WhatIf;