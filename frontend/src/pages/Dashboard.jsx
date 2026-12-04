import { useEffect, useState } from "react";

import {
  FolderGit2,
  ScanSearch,
  Bug,
  ShieldAlert,
  Plus,
  GitBranch,
  CircleCheck,
  Clock3,
  AlertCircle,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import ScanChart from "../components/dashboard/ScanChart";
import SeverityChart from "../components/dashboard/SeverityChart";

import { getDashboardSummary } from "../services/dashboardService";

const recentScans = [
  {
    name: "sentinel-backend",
    branch: "main",
    status: "Completed",
    findings: 12,
    time: "10 minutes ago",
  },
  {
    name: "payment-service",
    branch: "develop",
    status: "Completed",
    findings: 8,
    time: "1 hour ago",
  },
  {
    name: "auth-system",
    branch: "main",
    status: "Running",
    findings: 0,
    time: "In progress",
  },
];

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getDashboardSummary();

        if (isMounted) {
          setSummary(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load dashboard data. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-7">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-blue-400">
            SECURITY OPERATIONS
          </p>

          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Security Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor your repositories, vulnerabilities and AI security operations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href = "/projects";
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <Plus size={18} />
          New Scan
        </button>
      </section>

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-sm font-medium text-red-400">
              Dashboard data unavailable
            </p>

            <p className="mt-1 text-sm text-red-300/80">
              {error}
            </p>
          </div>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Projects"
          value={loading ? "..." : summary?.total_projects ?? 0}
          change="Live data"
          icon={FolderGit2}
          color="blue"
          trend="up"
        />

        <MetricCard
          title="Total Scans"
          value={loading ? "..." : summary?.total_scans ?? 0}
          change="Live data"
          icon={ScanSearch}
          color="purple"
          trend="up"
        />

        <MetricCard
          title="Security Findings"
          value={loading ? "..." : summary?.total_findings ?? 0}
          change="Live data"
          icon={Bug}
          color="orange"
          trend="up"
        />

        <MetricCard
          title="Critical Issues"
          value={loading ? "..." : summary?.critical_severity ?? 0}
          change="Live data"
          icon={ShieldAlert}
          color="red"
          trend="up"
        />
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <ScanChart />
        <SeverityChart />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111c2e]">
        <div className="flex items-center justify-between border-b border-slate-800 p-5">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Recent Security Scans
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest repository security activities
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              window.location.href = "/scans";
            }}
            className="text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-500">
              <tr className="border-b border-slate-800">
                <th className="px-5 py-4">PROJECT</th>
                <th className="px-5 py-4">BRANCH</th>
                <th className="px-5 py-4">STATUS</th>
                <th className="px-5 py-4">FINDINGS</th>
                <th className="px-5 py-4">LAST SCAN</th>
              </tr>
            </thead>

            <tbody>
              {recentScans.map((scan) => (
                <tr
                  key={scan.name}
                  className="border-b border-slate-800/70 last:border-0"
                >
                  <td className="px-5 py-4 font-medium text-white">
                    <span className="flex items-center gap-2">
                      <GitBranch size={17} className="text-slate-400" />
                      {scan.name}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {scan.branch}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-md px-2 py-1 ${
                        scan.status === "Completed"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {scan.status === "Completed" ? (
                        <CircleCheck size={13} />
                      ) : (
                        <Clock3 size={13} />
                      )}

                      {scan.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-semibold text-white">
                    {scan.findings}
                  </td>

                  <td className="px-5 py-4 text-slate-400">
                    {scan.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;