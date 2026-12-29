import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { loginUser } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await loginUser(form);

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("email", form.email);

      navigate("/dashboard");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
            <Activity size={16} className="text-black" />
          </div>
          <span className="font-semibold text-lg">VitalSense</span>
        </div>

        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
          <h1 className="text-2xl font-semibold text-center mb-1">Welcome back</h1>
          <p className="text-sm text-white/50 text-center mb-8">
            Log in to see today's score.
          </p>

          <form onSubmit={handleLogin}>
            <label className="block text-xs text-white/50 mb-2">Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-4 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition"
            />

            <label className="block text-xs text-white/50 mb-2">Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-6 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-medium py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-sm text-white/50 mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-cyan-300 hover:text-cyan-200">
              Register
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-white/30 mt-6">
          VitalSense · demo data, not medical advice
        </p>
      </div>
    </div>
  );
}

export default Login;