import { Construction } from "lucide-react";

export default function PlaceholderPage({ title, description }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-lg text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/20 bg-blue-500/10">
          <Construction size={30} className="text-blue-400" />
        </div>

        <h1 className="mb-3 text-2xl font-semibold text-white">
          {title}
        </h1>

        <p className="text-sm leading-6 text-slate-400">
          {description}
        </p>

        <div className="mt-6 inline-flex rounded-full border border-slate-700 bg-slate-800/60 px-4 py-2 text-xs text-slate-300">
          Under Development
        </div>
      </div>
    </div>
  );
}
