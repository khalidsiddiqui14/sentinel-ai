import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6 text-center">
      <h1 className="text-7xl font-bold text-blue-400">404</h1>

      <h2 className="mt-4 text-2xl font-semibold text-white">
        Page Not Found
      </h2>

      <p className="mt-3 text-slate-400">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-500"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
