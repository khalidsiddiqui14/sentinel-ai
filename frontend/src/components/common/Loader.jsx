import { LoaderCircle } from "lucide-react";

export default function Loader({ message = "Loading..." }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <LoaderCircle
        size={32}
        className="animate-spin text-blue-500"
      />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}
