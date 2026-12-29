import { Link } from "react-router-dom";
import { Brain, ShieldAlert, Activity, HeartPulse, ArrowRight } from "lucide-react";

function Landing() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-10 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
            <Activity size={16} className="text-black" />
          </div>
          <span className="font-semibold text-lg">VitalSense</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-white/70">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
          <Link to="/settings" className="hover:text-white transition">Settings</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto px-10 py-24">
        {/* Left */}
        <div>
          <span className="inline-block text-xs tracking-wide text-cyan-300 bg-cyan-400/10 border border-cyan-400/20 rounded-full px-3 py-1 mb-6">
            Predictive health intelligence
          </span>

          <h1 className="text-5xl font-bold leading-tight mb-6">
            Your body's data,
            <br />
            <span className="bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
              one honest score.
            </span>
          </h1>

          <p className="text-white/60 text-lg mb-8 max-w-md">
            VitalSense reads your wearable stream and forecasts recovery,
            sleep, stress and heart health — then explains exactly why the
            number moved.
          </p>

          <div className="flex items-center gap-4 mb-10">
            <Link
              to="/login"
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-medium px-6 py-3 rounded-full hover:opacity-90 transition"
            >
              Open the dashboard
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-full border border-white/15 text-white/80 hover:bg-white/5 transition"
            >
              Connect a device
            </Link>
          </div>

          <div className="flex gap-10">
            <div>
              <div className="text-2xl font-semibold">14</div>
              <div className="text-xs text-white/50">signals fused</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">3.2d</div>
              <div className="text-xs text-white/50">early warning lead</div>
            </div>
            <div>
              <div className="text-2xl font-semibold">94%</div>
              <div className="text-xs text-white/50">trend accuracy</div>
            </div>
          </div>
        </div>

        {/* Right - score card */}
        <div className="relative bg-white/[0.03] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <div className="flex flex-col items-center mb-6">
            <ScoreRing score={82} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <MiniStat label="Recovery" value="78%" color="cyan" points={[4, 7, 6, 9, 8, 10, 12]} />
            <MiniStat label="Sleep" value="7.4h" color="purple" points={[6, 4, 7, 3, 6, 5, 8]} />
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-6xl mx-auto px-10 pb-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <FeatureCard
          icon={<Brain size={20} className="text-cyan-300" />}
          title="Explainable AI"
          desc="Every score comes with the signals that moved it, ranked by impact."
        />
        <FeatureCard
          icon={<ShieldAlert size={20} className="text-purple-300" />}
          title="Early warning"
          desc="Anomaly detection flags drift days before you feel it."
        />
        <FeatureCard
          icon={<Activity size={20} className="text-cyan-300" />}
          title="Continuous signal"
          desc="HRV, sleep stages, respiration and load fused into one trend."
        />
        <FeatureCard
          icon={<HeartPulse size={20} className="text-purple-300" />}
          title="Cardio insight"
          desc="Resting heart rate and rhythm watched around the clock."
        />
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center text-xs text-white/40">
        VitalSense · demo data, not medical advice
      </footer>
    </div>
  );
}

function ScoreRing({ score }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-44 h-44">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth="10" fill="none" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          stroke="url(#scoreGradient)"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ filter: "drop-shadow(0 0 8px rgba(34,211,238,0.5))" }}
        />
        <defs>
          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] tracking-wide text-white/50">AI SCORE</span>
        <span className="text-4xl font-bold">{score}</span>
        <span className="text-[10px] text-white/50">Optimal range</span>
      </div>
    </div>
  );
}

function MiniStat({ label, value, color, points }) {
  const stroke = color === "cyan" ? "#22D3EE" : "#A855F7";
  const max = Math.max(...points);
  const min = Math.min(...points);
  const w = 100;
  const h = 30;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / (max - min || 1)) * h;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
      <div className="text-xs text-white/50 mb-1">{label}</div>
      <div className="text-lg font-semibold mb-2">{value}</div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8">
        <path d={path} fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-xl p-5 hover:border-white/20 hover:bg-white/[0.05] transition">
      <div className="mb-3">{icon}</div>
      <div className="font-medium mb-1">{title}</div>
      <div className="text-sm text-white/50 leading-relaxed">{desc}</div>
    </div>
  );
}

export default Landing;