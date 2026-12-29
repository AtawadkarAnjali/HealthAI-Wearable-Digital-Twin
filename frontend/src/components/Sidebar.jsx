import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LineChart,
  User,
  Settings,
  Sliders,
  LogOut,
  HeartPulse,
} from "lucide-react";

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/prediction", label: "Prediction", icon: LineChart },
    { to: "/whatif", label: "What If", icon: Sliders },
    { to: "/profile", label: "Profile", icon: User },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    navigate("/login");
  };

  return (
    <div className="w-64 flex-shrink-0 h-screen sticky top-0 bg-[#0A0A0F] border-r border-white/5 flex flex-col">
      {/* Brand */}
      <div className="px-6 py-6 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
            <HeartPulse size={16} className="text-black" />
          </div>
          <span className="font-semibold text-lg text-white">HealthAI</span>
        </div>
        <div className="text-xs text-white/40 mt-1 ml-10">Smart Health Assistant</div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-6 space-y-1">
        {links.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                active
                  ? "bg-gradient-to-r from-cyan-400/20 to-purple-500/20 text-white border border-cyan-400/20"
                  : "text-white/60 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-6 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-400 hover:bg-red-500/10 w-full transition"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;