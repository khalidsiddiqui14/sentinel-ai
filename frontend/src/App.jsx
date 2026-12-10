import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Layout
import MainLayout from "./components/layout/MainLayout";

// Pages
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Scans from "./pages/Scans";
import Findings from "./pages/Findings";
import AIAnalysis from "./pages/AIAnalysis";
import AgentReports from "./pages/AgentReports";
import RAGAssistant from "./pages/RAGAssistant";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";

// Agar login nahi hai to /login pe bhej do
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access_token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

// Sirf Admin ja sakta hai - User ko wapas Dashboard pe bhej do
function AdminRoute({ children }) {
  const token = localStorage.getItem("access_token");
  const role = localStorage.getItem("user_role");
  if (!token) return <Navigate to="/login" replace />;
  if (role !== "admin") return <Navigate to="/" replace />;
  return children;
}

function App() {
  const role = localStorage.getItem("user_role");

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Main Application - Login chahiye */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Admin ko Admin Dashboard, User ko normal Dashboard */}
          <Route path="/" element={role === "admin" ? <AdminDashboard /> : <Dashboard />} />
          <Route path="/dashboard" element={role === "admin" ? <AdminDashboard /> : <Dashboard />} />

          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/new" element={<Projects />} />
          <Route path="/project" element={<Projects />} />
          <Route path="/scans" element={<Scans />} />
          <Route path="/findings" element={<Findings />} />
          <Route path="/ai-analysis" element={<AIAnalysis />} />
          <Route path="/agent-reports" element={<AgentReports />} />
          <Route path="/rag-assistant" element={<RAGAssistant />} />
          <Route path="/settings" element={<Settings />} />

          {/* Sirf Admin */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminUsers />
              </AdminRoute>
            }
          />
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;