import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  Sparkles,
  UserCheck,
  Users,
  CheckSquare,
  UserCircle,
  GraduationCap,
  Building2,
  Shield,
  Layers,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const ROLE_LABELS = {
  student: "Student Portal",
  faculty: "Faculty Portal",
  tpo: "TPO Portal",
  admin: "Admin Portal",
  coordinator: "Coordinator Portal",
};

const getNavItems = (role) => {
  if (role === "student") {
    return [
      { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { to: "/drives", label: "Internship Drives", icon: Building2 },
      { to: "/applications", label: "Applications", icon: Briefcase },
      { to: "/logs", label: "Weekly Logs", icon: ClipboardList },
      { to: "/ai-tools", label: "AI Career Studio", icon: Sparkles },
      { to: "/profile", label: "My Profile", icon: UserCircle },
    ];
  }

  const items = [
    { to: "/coordinator", label: "Analytics Hub", icon: LayoutDashboard, end: true },
    { to: "/drives", label: "Companies & Drives", icon: Building2 },
    { to: "/coordinator/applications", label: "Verify Applications", icon: CheckSquare },
    { to: "/coordinator/students", label: "Students Directory", icon: Users },
  ];

  if (role === "tpo" || role === "admin") {
    items.push({ to: "/admin/academics", label: "Departments & Batches", icon: Layers });
  }
  if (role === "admin") {
    items.push({ to: "/admin/users", label: "Users & Roles", icon: Shield });
  }

  items.push(
    { to: "/ai-tools", label: "AI Career Studio", icon: Sparkles },
    { to: "/profile", label: "My Profile", icon: UserCircle }
  );

  return items;
};

export const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const navItems = getNavItems(user?.role);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white block leading-tight">
                InternTrack AI
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                {ROLE_LABELS[user?.role] || "Portal"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 mb-2 rounded-lg bg-slate-800/60">
            <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                <UserCheck className="w-3 h-3" />
                <span className="uppercase">{user?.role}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};
