import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { useAuth } from "../../context/AuthContext";

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={logout}
      />

      <div className="min-h-screen lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} user={user} />

        <main className="min-h-[calc(100vh-64px)] p-4 sm:p-6 lg:p-8 bg-[#0A0A0A]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;