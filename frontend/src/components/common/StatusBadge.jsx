export default function StatusBadge({ status = "Unknown" }) {
  const normalizedStatus = status.toLowerCase();

  const styles = {
    completed: "border-green-500/20 bg-green-500/10 text-green-400",
    success: "border-green-500/20 bg-green-500/10 text-green-400",
    running: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    pending: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    failed: "border-red-500/20 bg-red-500/10 text-red-400",
    critical: "border-red-500/20 bg-red-500/10 text-red-400",
    high: "border-orange-500/20 bg-orange-500/10 text-orange-400",
    medium: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    low: "border-green-500/20 bg-green-500/10 text-green-400",
  };

  const badgeStyle =
    styles[normalizedStatus] ||
    "border-slate-600 bg-slate-800 text-slate-300";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${badgeStyle}`}
    >
      {status}
    </span>
  );
}
