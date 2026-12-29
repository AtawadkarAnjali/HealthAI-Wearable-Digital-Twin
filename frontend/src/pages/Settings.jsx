import Sidebar from "../components/Sidebar";

import {
  FaApple,
  FaHeartbeat,
  FaMoon,
  FaBell,
  FaSignOutAlt,
  FaUserShield,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

function Settings() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="flex bg-[#0A0A0F] min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 p-8 text-white">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <div className="space-y-6 max-w-3xl">
          {/* Wearables */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-5 flex items-center gap-3">
              <FaApple className="text-cyan-300" />
              Wearable Devices
            </h2>

            <div className="flex justify-between items-center border border-white/10 rounded-xl p-4 mb-4">
              <div>
                <h3 className="font-semibold text-sm">Apple Watch</h3>
                <p className="text-white/40 text-sm mt-0.5">
                  Connect your Apple Watch to sync health data.
                </p>
              </div>
              <button className="bg-gradient-to-r from-cyan-400 to-purple-500 text-black text-sm font-medium px-6 py-2 rounded-lg hover:opacity-90 transition">
                Connect
              </button>
            </div>

            <div className="flex justify-between items-center border border-white/10 rounded-xl p-4">
              <div>
                <h3 className="font-semibold text-sm">HealthKit</h3>
                <p className="text-white/40 text-sm mt-0.5">
                  Import health records from Apple Health.
                </p>
              </div>
              <button className="bg-gradient-to-r from-cyan-400 to-purple-500 text-black text-sm font-medium px-6 py-2 rounded-lg hover:opacity-90 transition">
                Connect
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-5 flex items-center gap-3">
              <FaUserShield className="text-purple-300" />
              Preferences
            </h2>

            <div className="flex justify-between items-center py-3 border-b border-white/10 text-sm">
              <div className="flex items-center gap-3 text-white/70">
                <FaBell />
                Notifications
              </div>
              <input type="checkbox" className="w-5 h-5 accent-cyan-400" defaultChecked />
            </div>

            <div className="flex justify-between items-center py-3 border-b border-white/10 text-sm">
              <div className="flex items-center gap-3 text-white/70">
                <FaMoon />
                Dark Mode
              </div>
              <input type="checkbox" className="w-5 h-5 accent-cyan-400" defaultChecked disabled />
            </div>

            <div className="flex justify-between items-center py-3 text-sm">
              <div className="flex items-center gap-3 text-white/70">
                <FaHeartbeat />
                Auto Health Sync
              </div>
              <input type="checkbox" className="w-5 h-5 accent-cyan-400" defaultChecked />
            </div>
          </div>

          {/* Logout */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <button
              onClick={logout}
              className="bg-red-500/10 border border-red-400/30 hover:bg-red-500/20 text-red-400 px-8 py-3 rounded-xl flex items-center gap-3 transition"
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;