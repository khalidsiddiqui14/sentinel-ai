import {
  Bell,
  Menu,
  Search,
  ChevronDown,
} from "lucide-react";

import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/": "Security Overview",
  "/projects": "Projects",
  "/scans": "Security Scans",
  "/findings": "Security Findings",
  "/ai-analysis": "AI Analysis",
  "/agent-reports": "Agent Reports",
  "/rag-assistant": "RAG Assistant",
  "/settings": "Settings",
};

function Navbar({ onMenuClick }) {
  const location = useLocation();

  const pageTitle =
    PAGE_TITLES[location.pathname] || "SentinelAI";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-[#101a2a] px-4 sm:px-7">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="text-slate-300 hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 text-sm sm:flex">
          <span className="text-slate-500">Workspace</span>
          <span className="text-slate-700">/</span>
          <span className="font-medium text-white">
            {pageTitle}
          </span>
        </div>

        <span className="text-sm font-semibold text-white sm:hidden">
          SentinelAI
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 text-xs text-emerald-400 md:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Development environment
        </div>

        <button
          className="text-slate-400 transition hover:text-white"
          aria-label="Search"
        >
          <Search size={19} />
        </button>

        <button
          className="relative text-slate-400 transition hover:text-white"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            SA
          </div>

          <span className="hidden text-xs font-medium text-slate-200 sm:block">
            Admin
          </span>

          <ChevronDown
            size={15}
            className="hidden text-slate-400 sm:block"
          />
        </div>
      </div>
    </header>
  );
}

export default Navbar;
