import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

const SEVERITY_COLORS = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#eab308",
  Low: "#22c55e",
  Unknown: "#64748b",
};

function SeverityChart({ summary, loading }) {
  const data = [
    {
      name: "Critical",
      value: summary?.critical_severity ?? 0,
      color: SEVERITY_COLORS.Critical,
    },
    {
      name: "High",
      value: summary?.high_severity ?? 0,
      color: SEVERITY_COLORS.High,
    },
    {
      name: "Medium",
      value: summary?.medium_severity ?? 0,
      color: SEVERITY_COLORS.Medium,
    },
    {
      name: "Low",
      value: summary?.low_severity ?? 0,
      color: SEVERITY_COLORS.Low,
    },
    {
      name: "Unknown",
      value: summary?.unknown_severity ?? 0,
      color: SEVERITY_COLORS.Unknown,
    },
  ];

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
      <h3 className="text-sm font-semibold text-white">
        Findings by Severity
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        Vulnerability distribution
      </p>

      <div className="relative mt-3 h-56">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">
              Loading severity data...
            </p>
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.filter((item) => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111c2e",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#ffffff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-2xl text-white">
                {total}
              </strong>

              <span className="text-xs text-slate-400">
                Total issues
              </span>
            </div>

            {total === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-xs text-slate-500">
                  No findings yet
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {data.map((item) => {
          const percentage =
            total > 0
              ? ((item.value / total) * 100).toFixed(1)
              : "0.0";

          return (
            <div
              key={item.name}
              className="flex justify-between gap-2 text-xs"
            >
              <span className="flex items-center gap-2 text-slate-400">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                {item.name}
              </span>

              <strong className="text-white">
                {loading ? "..." : `${percentage}%`}
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SeverityChart;
