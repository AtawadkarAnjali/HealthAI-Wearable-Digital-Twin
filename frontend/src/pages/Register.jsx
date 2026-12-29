import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity } from "lucide-react";
import { registerUser } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      alert(response.data.message);

      navigate("/login");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.detail || "Registration failed");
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
          <h1 className="text-2xl font-semibold text-center mb-1">Create your account</h1>
          <p className="text-sm text-white/50 text-center mb-8">
            Start tracking your recovery, sleep and stress.
          </p>

          <form onSubmit={handleRegister}>
            <label className="block text-xs text-white/50 mb-2">Full name</label>
            <input
              type="text"
              name="name"
              placeholder="Jane Doe"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-4 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition"
            />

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
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-4 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition"
            />

            <label className="block text-xs text-white/50 mb-2">Confirm password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              className="w-full bg-white/[0.04] border border-white/10 rounded-lg px-4 py-3 mb-6 text-sm placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-medium py-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>

          <p className="text-center text-sm text-white/50 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-cyan-300 hover:text-cyan-200">
              Login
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

export default Register;