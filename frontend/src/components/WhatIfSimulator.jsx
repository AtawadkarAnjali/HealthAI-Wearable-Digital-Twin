import { useState, useEffect, useRef } from "react";
import { Sliders, RefreshCw } from "lucide-react";
import { getWhatIf } from "../services/api";

// Sliders represent a DELTA from the user's current baseline value,
// e.g. "+1 hour of sleep" rather than an absolute number.
const SLIDER_CONFIG = [
  { key: "sleep_hours", label: "Sleep", unit: "h", min: -2, max: 2, step: 0.5, color: "#C084FC" },
  { key: "hrv", label: "HRV", unit: "ms", min: -20, max: 20, step: 1, color: "#22D3EE" },
  { key: "resting_heart_rate", label: "Resting HR", unit: "bpm", min: -10, max: 10, step: 1, color: "#F87171" },
  { key: "day_strain", label: "Day Strain", unit: "", min: -5, max: 5, step: 0.5, color: "#FB923C" },
];

function WhatIfSimulator({ email, baseline }) {
  // deltas[key] = how far the user has moved the slider from baseline
  const [deltas, setDeltas] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const handleSliderChange = (key, value) => {
    setDeltas((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    // Don't fire until the user has actually moved something
    if (Object.keys(deltas).length === 0) return;

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const overrides = {};
        SLIDER_CONFIG.forEach(({ key }) => {
          const base = Number(baseline?.[key]) || 0;
          const delta = deltas[key] || 0;
          overrides[key] = base + delta;
        });

        const response = await getWhatIf(email, overrides);
        const preds = response.data?.predictions || {};
        setResult({
          recovery: preds.recovery != null ? Number(preds.recovery).toFixed(2) : null,
          sleep_quality:
            (preds.sleep_quality?.prediction ?? preds.sleep_quality) != null
              ? Number(preds.sleep_quality?.prediction ?? preds.sleep_quality).toFixed(2)
              : null,
          stress_fatigue: preds.stress_fatigue,
        });
      } catch (err) {
        console.error("What-if error:", err);
      } finally {
        setLoading(false);
      }
    }, 350); // debounce so we don't hit the API on every pixel of drag

    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deltas]);

  const resetSliders = () => {
    setDeltas({});
    setResult(null);
  };

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center">
            <Sliders size={18} className="text-cyan-300" />
          </div>
          <div>
            <h3 className="font-bold">What if...?</h3>
            <p className="text-xs text-white/40">
              Adjust today's signals and see how your predictions shift
            </p>
          </div>
        </div>

        <button
          onClick={resetSliders}
          className="flex items-center gap-1.5 text-xs text-white/50 hover:text-white border border-white/10 rounded-lg px-3 py-1.5 transition"
        >
          <RefreshCw size={12} />
          Reset
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-5">
        {SLIDER_CONFIG.map(({ key, label, unit, min, max, step, color }) => {
          const delta = deltas[key] || 0;
          return (
            <div key={key}>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-white/70">{label}</span>
                <span className="font-medium" style={{ color }}>
                  {delta > 0 ? "+" : ""}
                  {delta}
                  {unit}
                </span>
              </div>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={delta}
                onChange={(e) => handleSliderChange(key, Number(e.target.value))}
                className="w-full accent-cyan-400"
                style={{ accentColor: color }}
              />
            </div>
          );
        })}
      </div>

      {/* Live result */}
      <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-white/10">
        <ResultTile
          label="Recovery"
          value={result?.recovery}
          baseline={baseline?.recovery}
          loading={loading}
          color="#34D399"
        />
        <ResultTile
          label="Sleep"
          value={result?.sleep_quality}
          baseline={baseline?.sleep_quality}
          loading={loading}
          color="#C084FC"
        />
        <ResultTile
          label="Stress"
          value={result?.stress_fatigue?.prediction === 1 ? "High" : result?.stress_fatigue ? "Low" : null}
          baseline={null}
          loading={loading}
          color="#F87171"
          isText
        />
      </div>

      {!result && Object.keys(deltas).length === 0 && (
        <p className="text-xs text-white/30 text-center mt-5">
          Move a slider above to simulate a change
        </p>
      )}
    </div>
  );
}

function ResultTile({ label, value, baseline, loading, color, isText }) {
  const diff =
    !isText && value != null && baseline != null ? Number(value) - Number(baseline) : null;

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-center overflow-hidden">
      <div className="text-xs text-white/40 mb-1">{label}</div>
      <div
        className="text-lg font-bold truncate"
        style={{ color: value != null ? color : "rgba(255,255,255,0.3)" }}
      >
        {loading ? "…" : value != null ? value : "--"}
      </div>
      {diff !== null && !loading && (
        <div className={`text-xs mt-0.5 ${diff >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
          {diff >= 0 ? "+" : ""}
          {diff.toFixed(1)}
        </div>
      )}
    </div>
  );
}

export default WhatIfSimulator;