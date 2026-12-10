import { ShieldCheck, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import {
  NAVIGATION,
  SETTINGS_NAVIGATION,
  APP_NAME,
} from "../../utils/constants";

function Sidebar({ isOpen, onClose }) {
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
              <p className="text- tracking- text-[#D4AF37]/70 font-bold">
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
          <p className="mb-3 px-3 text- font-bold tracking-widest text-zinc-500">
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
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                      isActive
                        ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black font-bold"
                        : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-4 pb-5">
          <p className="mb-3 px-3 text- font-bold tracking-widest text-zinc-500">
            PREFERENCES
          </p>

          <NavLink
            to={SETTINGS_NAVIGATION.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-3 text-sm ${
                isActive
                  ? "bg-gradient-to-r from-[#F5D67B] to-[#D4AF37] text-black font-bold"
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <SETTINGS_NAVIGATION.icon size={19} />
            {SETTINGS_NAVIGATION.label}
          </NavLink>

          <div className="mt-6 rounded-xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#D4AF37]/15 to-transparent p-4">
            <ShieldCheck size={21} className="mb-3 text-[#D4AF37]" />
            <h3 className="text-sm font-semibold text-white">
              SentinelAI Engine
            </h3>
            <p className="mt-1 text-xs text-zinc-400">
              Local AI security platform
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Development mode
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;