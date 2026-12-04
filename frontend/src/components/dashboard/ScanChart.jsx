
import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getScans } from "../../services/scanService";

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function ScanChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchScanActivity = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch the latest 100 scans
        const scans = await getScans(0, 100);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Prepare the last seven days
        const lastSevenDays = [];

        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(today.getDate() - i);

          lastSevenDays.push({
            date: getDateKey(date),
            day: date.toLocaleDateString("en-US", {
              weekday: "short",
            }),
            scans: 0,
          });
        }

        const dailyCounts = new Map(
          lastSevenDays.map((item) => [item.date, item])
        );

        // Count scans using the backend started_at field
        scans.forEach((scan) => {
          if (!scan.started_at) return;

          const scanDate = new Date(scan.started_at);

          if (Number.isNaN(scanDate.getTime())) return;

          const dateKey = getDateKey(scanDate);
          const dayData = dailyCounts.get(dateKey);

          if (dayData) {
            dayData.scans += 1;
          }
        });

        if (isMounted) {
          setData(lastSevenDays);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load scan activity."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchScanActivity();

    return () => {
      isMounted = false;
    };
  }, []);

  const hasScans = data.some((item) => item.scans > 0);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
      <h3 className="text-sm font-semibold text-white">
        Scan Activity
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        Security scans over the last 7 days
      </p>

      <div className="mt-6 h-64">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">
              Loading scan activity...
            </p>
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center">
            <p className="max-w-xs text-center text-sm text-red-400">
              {error}
            </p>
          </div>
        ) : !hasScans ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400">
              No scans recorded in the last 7 days.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#26364d"
                vertical={false}
              />

              <XAxis
                dataKey="day"
                stroke="#8491a5"
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                allowDecimals={false}
                stroke="#8491a5"
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#172338",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                formatter={(value) => [value, "Scans"]}
              />

              <Bar
                dataKey="scans"
                name="Scans"
                fill="#5685ff"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export default ScanChart;
