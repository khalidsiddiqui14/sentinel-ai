
import { useEffect, useMemo, useState } from "react";

import {
  ScanSearch,
  Plus,
  RefreshCw,
  Search,
  FolderGit2,
  ShieldCheck,
  AlertTriangle,
  Clock3,
  X,
  ExternalLink,
  Bug,
  ShieldAlert,
} from "lucide-react";

import {
  createScan,
  getScans,
  getScanStatistics,
} from "../services/scanService";

import { getProjects } from "../services/projectService";

function getList(response) {
  if (Array.isArray(response)) return response;

  return (
    response?.items ||
    response?.scans ||
    response?.projects ||
    response?.data ||
    []
  );
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatus(status) {
  const value = String(status || "unknown").toLowerCase();

  if (["completed", "success", "successful"].includes(value)) {
    return {
      label: "Completed",
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-400",
    };
  }

  if (["failed", "error"].includes(value)) {
    return {
      label: "Failed",
      className: "border-red-500/20 bg-red-500/10 text-red-400",
    };
  }

  if (
    ["running", "in_progress", "processing"].includes(value)
  ) {
    return {
      label: "Running",
      className: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    };
  }

  if (["pending", "queued", "created"].includes(value)) {
    return {
      label: "Pending",
      className:
        "border-amber-500/20 bg-amber-500/10 text-amber-400",
    };
  }

  return {
    label: status || "Unknown",
    className: "border-slate-600 bg-slate-800 text-slate-400",
  };
}

function getDuration(startedAt, completedAt) {
  if (!startedAt || !completedAt) return "—";

  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    return "—";
  }

  const seconds = Math.floor((end - start) / 1000);

  if (seconds < 60) return `${seconds}s`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes < 60) {
    return `${minutes}m ${remainingSeconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

const severityItems = [
  {
    key: "critical_findings",
    label: "Critical",
    color: "text-red-400",
  },
  {
    key: "high_findings",
    label: "High",
    color: "text-orange-400",
  },
  {
    key: "medium_findings",
    label: "Medium",
    color: "text-yellow-400",
  },
  {
    key: "low_findings",
    label: "Low",
    color: "text-emerald-400",
  },
  {
    key: "unknown_findings",
    label: "Unknown",
    color: "text-slate-400",
  },
];

function Scans() {
  const [scans, setScans] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [selectedScan, setSelectedScan] = useState(null);
  const [scanStatistics, setScanStatistics] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchPageData = async () => {
    try {
      setLoading(true);
      setError("");

      const [scanResponse, projectResponse] = await Promise.all([
        getScans(0, 100),
        getProjects(0, 100),
      ]);

      setScans(getList(scanResponse));
      setProjects(getList(projectResponse));
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load scan data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPageData();
  }, []);

  const handleStartScan = async (event) => {
    event.preventDefault();

    if (!selectedProject) {
      setError("Please select a project before starting a scan.");
      return;
    }

    try {
      setStarting(true);
      setError("");
      setMessage("");

      await createScan(Number(selectedProject));

      setMessage("Security scan started successfully.");
      setShowForm(false);
      setSelectedProject("");

      await fetchPageData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to start the security scan."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleViewDetails = async (scan) => {
    setSelectedScan(scan);
    setScanStatistics(null);
    setDetailsLoading(true);
    setError("");

    try {
      const statistics = await getScanStatistics(scan.id);
      setScanStatistics(statistics);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load scan statistics."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const filteredScans = useMemo(() => {
    const query = search.toLowerCase();

    return scans.filter((scan) => {
      return (
        String(scan.id).includes(query) ||
        String(scan.project_id).includes(query) ||
        String(scan.scan_type || "").toLowerCase().includes(query) ||
        String(scan.status || "").toLowerCase().includes(query)
      );
    });
  }, [scans, search]);

  const completedCount = scans.filter((scan) =>
    ["completed", "success", "successful"].includes(
      String(scan.status || "").toLowerCase()
    )
  ).length;

  const runningCount = scans.filter((scan) =>
    ["running", "in_progress", "processing"].includes(
      String(scan.status || "").toLowerCase()
    )
  ).length;

  const failedCount = scans.filter((scan) =>
    ["failed", "error"].includes(
      String(scan.status || "").toLowerCase()
    )
  ).length;

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <ScanSearch size={16} />
            <span>Security Operations</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Security Scans
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Run security scans and monitor repository scan history.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(true);
            setError("");
            setMessage("");
          }}
          disabled={projects.length === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={18} />
          Start New Scan
        </button>
      </div>

      {/* Notifications */}
      {message && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Start scan form */}
      {showForm && (
        <div className="rounded-xl border border-slate-700 bg-[#111c2e] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Start Security Scan
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Select a registered project to scan its repository.
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleStartScan} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Select Project
              </label>

              <select
                value={selectedProject}
                onChange={(event) =>
                  setSelectedProject(event.target.value)
                }
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
              >
                <option value="">Choose a project</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={starting || !selectedProject}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {starting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <ScanSearch size={16} />
                )}

                {starting ? "Starting Scan..." : "Run Security Scan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Scans</p>
            <ScanSearch size={19} className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {scans.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Completed</p>
            <ShieldCheck size={19} className="text-emerald-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {completedCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Running</p>
            <Clock3 size={19} className="text-blue-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {runningCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Failed</p>
            <AlertTriangle size={19} className="text-red-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-white">
            {failedCount}
          </p>
        </div>
      </div>

      {/* Search and refresh */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-slate-800 bg-[#111c2e] px-4">
          <Search size={18} className="text-slate-500" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by scan ID, project ID or status..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          onClick={fetchPageData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Scan history */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111c2e]">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-semibold text-white">Scan History</h2>
          <p className="mt-1 text-xs text-slate-400">
            Recent security scans from your registered projects
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <RefreshCw
              size={24}
              className="animate-spin text-blue-400"
            />
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ScanSearch
              size={40}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-4 font-semibold text-white">
              {search ? "No matching scans" : "No scans yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {search
                ? "Try another search term."
                : "Start a security scan to see repository results here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-[#0d1728] text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Scan</th>
                  <th className="px-5 py-4 font-medium">Project ID</th>
                  <th className="px-5 py-4 font-medium">Scan Type</th>
                  <th className="px-5 py-4 font-medium">Started</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredScans.map((scan) => {
                  const status = getStatus(scan.status);

                  return (
                    <tr
                      key={scan.id}
                      className="transition hover:bg-slate-800/30"
                    >
                      <td className="px-5 py-4 font-medium text-white">
                        #{scan.id}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-300">
                          <FolderGit2
                            size={16}
                            className="text-blue-400"
                          />
                          #{scan.project_id}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-300">
                        {scan.scan_type}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-400">
                        {formatDate(scan.started_at)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleViewDetails(scan)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                        >
                          View Details
                          <ExternalLink size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scan details */}
      {selectedScan && (
        <div className="rounded-xl border border-slate-700 bg-[#111c2e] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-blue-400">
                Scan Details
              </p>

              <h2 className="mt-2 text-lg font-semibold text-white">
                Scan #{selectedScan.id}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Project #{selectedScan.project_id} · {selectedScan.scan_type}
              </p>
            </div>

            <button
              onClick={() => setSelectedScan(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X size={19} />
            </button>
          </div>

          {detailsLoading ? (
            <div className="flex min-h-28 items-center justify-center">
              <RefreshCw
                size={22}
                className="animate-spin text-blue-400"
              />
            </div>
          ) : scanStatistics ? (
            <div className="mt-6 space-y-6">
              {/* Overview */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-4">
                  <p className="text-xs text-slate-400">
                    Total Findings
                  </p>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {scanStatistics.total_findings}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-4">
                  <p className="text-xs text-slate-400">
                    Scan Status
                  </p>
                  <p className="mt-2 font-semibold text-white">
                    {getStatus(selectedScan.status).label}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-4">
                  <p className="text-xs text-slate-400">
                    Duration
                  </p>
                  <p className="mt-2 text-xl font-bold text-white">
                    {getDuration(
                      selectedScan.started_at,
                      selectedScan.completed_at
                    )}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-[#0b1120] p-4">
                  <p className="text-xs text-slate-400">
                    Completed At
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">
                    {formatDate(selectedScan.completed_at)}
                  </p>
                </div>
              </div>

              {/* Severity breakdown */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <ShieldAlert
                    size={18}
                    className="text-blue-400"
                  />
                  <h3 className="font-semibold text-white">
                    Severity Breakdown
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {severityItems.map((item) => (
                    <div
                      key={item.key}
                      className="rounded-lg border border-slate-800 bg-[#0b1120] p-4"
                    >
                      <p className="text-xs text-slate-400">
                        {item.label}
                      </p>

                      <p
                        className={`mt-2 text-2xl font-bold ${item.color}`}
                      >
                        {scanStatistics[item.key] ?? 0}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scanner breakdown */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Bug size={18} className="text-blue-400" />
                  <h3 className="font-semibold text-white">
                    Scanner Breakdown
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    {
                      label: "Bandit",
                      key: "bandit_findings",
                    },
                    {
                      label: "OSV-Scanner",
                      key: "osv_findings",
                    },
                    {
                      label: "Gitleaks",
                      key: "gitleaks_findings",
                    },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="rounded-lg border border-slate-800 bg-[#0b1120] p-4"
                    >
                      <p className="text-xs text-slate-400">
                        {item.label}
                      </p>

                      <p className="mt-2 text-2xl font-bold text-white">
                        {scanStatistics[item.key] ?? 0}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-400">
              Statistics are not available for this scan.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Scans;
