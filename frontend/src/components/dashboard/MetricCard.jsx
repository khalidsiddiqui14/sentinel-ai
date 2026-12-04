function MetricCard({ title, value, change, icon: Icon, color, trend }) {
  const colors = {
    blue: "bg-blue-500/10 text-blue-400",
    purple: "bg-purple-500/10 text-purple-400",
    orange: "bg-orange-500/10 text-orange-400",
    red: "bg-red-500/10 text-red-400",
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-lg p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold text-white">{value}</h2>

      <p className="mt-3 text-xs text-slate-500">
        <span className={trend === "up" ? "text-emerald-400" : "text-red-400"}>
          {change}
        </span>{" "}
        compared to previous period
      </p>
    </div>
  );
}

export default MetricCard;
