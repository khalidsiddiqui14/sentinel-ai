import { ShieldCheck, X, Users, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  NAVIGATION,
  SETTINGS_NAVIGATION,
  APP_NAME,
} from "../../utils/constants";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
    isActive
      ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black font-bold"
      : "text-zinc-400 hover:bg-white/5 hover:text-white"
  }`;

function Sidebar({ isOpen, onClose, user, onLogout }) {
  const isAdmin = user?.role === "admin";
  const displayName = user?.full_name || user?.username || "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      {isOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          border-r border-[#D4AF37]/20 bg-[#0D0D0D]
          transition-transform duration-300
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex h-20 items-center justify-between border-b border-[#D4AF37]/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-[#F5D67B] via-[#D4AF37] to-[#8C6A00] p-2.5">
              <ShieldCheck size={25} className="text-black" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wide text-white">
                {APP_NAME}
              </h1>
              <p className="text-[10px] tracking-widest text-[#D4AF37]/70 font-bold">
                SECURITY PLATFORM
              </p>
            </div>
          </div>

          <button
            className="text-zinc-400 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[11px] font-bold tracking-widest text-zinc-500">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {NAVIGATION.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={linkClass}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* Sirf admin ko dikhega */}
            {isAdmin && (
  <>
    <NavLink to="/admin" end onClick={onClose} className={linkClass}>
      <Users size={19} />
      <span>Admin Panel</span>
    </NavLink>
    <NavLink to="/admin/users" onClick={onClose} className={linkClass}>
      <Users size={19} />
      <span>Manage Users</span>
    </NavLink>
  </>
)}
          </nav>
        </div>

        <div className="mt-auto px-4 pb-5">
          <p className="mb-3 px-3 text-[11px] font-bold tracking-widest text-zinc-500">
            PREFERENCES
          </p>

          <NavLink
            to={SETTINGS_NAVIGATION.path}
            onClick={onClose}
            className={linkClass}
          >
            <SETTINGS_NAVIGATION.icon size={19} />
            {SETTINGS_NAVIGATION.label}
          </NavLink>

          {/* User card: profile link + logout */}
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/15 to-transparent p-3">
            <NavLink
              to="/profile"
              onClick={onClose}
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37] text-sm font-black text-black">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {displayName}
                </p>
                <p className="text-xs capitalize text-zinc-400">
                  {user?.role || "user"}
                </p>
              </div>
            </NavLink>

            <button
              onClick={onLogout}
              className="text-zinc-400 hover:text-red-400"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;