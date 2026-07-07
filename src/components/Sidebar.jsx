import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Camera,
  Salad,
  LogOut,
  Flame,
} from "lucide-react";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add", label: "Add Entry", icon: PlusCircle },
  { to: "/entries", label: "My Entries", icon: ClipboardList },
  { to: "/scanner", label: "AI Food Scanner", icon: Camera },
  { to: "/diet", label: "AI Diet Plan", icon: Salad },
];

export default function Sidebar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-orange-100 flex flex-col p-5">
      <div className="flex items-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center">
          <Flame className="text-white" size={22} />
        </div>
        <span className="text-xl font-bold brand-text">EaseCal</span>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${
                isActive
                  ? "brand-gradient text-white shadow"
                  : "text-gray-700 hover:bg-orange-50"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-orange-100 pt-4 mt-4">
        <p className="text-xs text-gray-500 mb-2 truncate">{user?.email}</p>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm"
        >
          <LogOut size={16} /> Log out
        </button>
      </div>
    </aside>
  );
}