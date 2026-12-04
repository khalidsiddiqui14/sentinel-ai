import {
  LayoutDashboard,
  FolderGit2,
  ScanSearch,
  Bug,
  BrainCircuit,
  Bot,
  Database,
  Settings,
} from "lucide-react";

export const APP_NAME = "SentinelAI";

export const NAVIGATION = [
  {
    label: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    path: "/projects",
    icon: FolderGit2,
  },
  {
    label: "Security Scans",
    path: "/scans",
    icon: ScanSearch,
  },
  {
    label: "Findings",
    path: "/findings",
    icon: Bug,
  },
  {
    label: "AI Analysis",
    path: "/ai-analysis",
    icon: BrainCircuit,
  },
  {
    label: "Agent Reports",
    path: "/agent-reports",
    icon: Bot,
  },
  {
    label: "RAG Assistant",
    path: "/rag-assistant",
    icon: Database,
  },
];

export const SETTINGS_NAVIGATION = {
  label: "Settings",
  path: "/settings",
  icon: Settings,
};
