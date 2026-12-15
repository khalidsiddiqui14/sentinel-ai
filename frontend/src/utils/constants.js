import {
  LayoutDashboard,
  FolderGit2,
  ScanSearch,
  Bug,
  BrainCircuit,
  Bot,
  Database,
  Settings,
  ShieldCheck,
  Users,
  UserCircle,
} from "lucide-react";

export const APP_NAME = "SentinelAI";

export const NAVIGATION = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Projects", path: "/projects", icon: FolderGit2 },
  { label: "Security Scans", path: "/scans", icon: ScanSearch },
  { label: "Findings", path: "/findings", icon: Bug },
  { label: "AI Analysis", path: "/ai-analysis", icon: BrainCircuit },
  { label: "Agent Reports", path: "/agent-reports", icon: Bot },
  { label: "RAG Assistant", path: "/rag-assistant", icon: Database },
];

// Sirf admin ko dikhega
export const ADMIN_NAVIGATION = [
  { label: "Admin Panel", path: "/admin", icon: ShieldCheck, end: true },
  { label: "Manage Users", path: "/admin/users", icon: Users },
];

export const SETTINGS_NAVIGATION = {
  label: "Settings",
  path: "/settings",
  icon: Settings,
};

export const PROFILE_NAVIGATION = {
  label: "My Profile",
  path: "/profile",
  icon: UserCircle,
};