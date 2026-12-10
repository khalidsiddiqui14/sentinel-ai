import { useEffect, useState } from "react";

import {
  FolderGit2,
  GitBranch,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/projectService";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    repository_url: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getErrorMessage = (err) => {
    const detail = err.response?.data?.detail;
    if (Array.isArray(detail)) return detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
    if (typeof detail === "object" && detail !== null) return JSON.stringify(detail);
    if (typeof detail === "string") return detail;
    if (err.response?.status === 404) return "API Not Found - Backend me /projects/ route check karo";
    if (err.code === "ERR_NETWORK") return "Backend not reachable - 50 sec wait karke Refresh dabao";
    return "Unable to save project. Please try again.";
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getProjects(0, 100);

      const projectList = Array.isArray(result)
        ? result
        : result?.items || result?.projects || [];

      setProjects(projectList);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const resetForm = () => {
    setFormData({
      name: "",
      repository_url: "",
    });

    setEditingProject(null);
    setShowForm(false);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        name: formData.name.trim(),
        repository_url: formData.repository_url.trim(),
        description: `Security scan for ${formData.name.trim()}`,
      };

      if (editingProject) {
        await updateProject(editingProject.id, payload);
        setMessage("Project updated successfully.");
      } else {
        await createProject(payload);
        setMessage("Project created successfully.");
      }

      resetForm();
      await fetchProjects();
    } catch (err) {
      console.log("PROJECT ERROR:", err.response?.data);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);

    setFormData({
      name: project.name || "",
      repository_url: project.repository_url || "",
    });

    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await deleteProject(project.id);

      setProjects((previous) =>
        previous.filter((item) => item.id !== project.id)
      );

      setMessage("Project deleted successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filteredProjects = projects.filter((project) => {
    const name = project.name?.toLowerCase() || "";
    const repository =
      project.repository_url?.toLowerCase() || "";

    const query = search.toLowerCase();

    return name.includes(query) || repository.includes(query);
  });

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-blue-400">
            <FolderGit2 size={16} />
            <span>Project Management</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Connect repositories and manage your security projects.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingProject(null);
            setFormData({
              name: "",
              repository_url: "",
            });
            setShowForm(true);
            setError("");
            setMessage("");
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <span>{message}</span>
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle size={17} />
            {error}
          </div>

          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {showForm && (
        <div className="rounded-xl border border-slate-700 bg-[#111c2e] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                {editingProject ? "Edit Project" : "Add New Project"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Enter your project details and repository URL.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Project Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. My Backend Application"
                required
                className="w-full rounded-lg border border-slate-700 bg-[#0b1120] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                【entity-GitHub¦canonical_name=GitHub】 Repository URL
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-[#0b1120] px-4 focus-within:border-blue-500">
                <GitBranch size={18} className="text-slate-400" />

                <input
                  type="url"
                  name="repository_url"
                  value={formData.repository_url}
                  onChange={handleInputChange}
                  placeholder="https://github.com/username/repository"
                  required
                  className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-600"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && (
                  <RefreshCw size={16} className="animate-spin" />
                )}

                {saving
                  ? "Saving..."
                  : editingProject
                    ? "Update Project"
                    : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total Projects</p>
            <FolderGit2 size={19} className="text-blue-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {projects.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Repositories</p>
            <GitBranch size={19} className="text-purple-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {projects.filter((project) => project.repository_url).length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Showing Projects</p>
            <Search size={19} className="text-emerald-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {filteredProjects.length}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-slate-800 bg-[#111c2e] px-4">
          <Search size={18} className="text-slate-500" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects or repositories..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          onClick={fetchProjects}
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

      {loading ? (
        <div className="flex min-h-52 items-center justify-center rounded-xl border border-slate-800 bg-[#111c2e]">
          <div className="text-center">
            <RefreshCw
              size={25}
              className="mx-auto animate-spin text-blue-400"
            />
            <p className="mt-3 text-sm text-slate-400">
              Loading projects...
            </p>
          </div>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-[#111c2e] px-6 py-16 text-center">
          <FolderGit2
            size={42}
            className="mx-auto text-slate-600"
          />

          <h3 className="mt-4 text-lg font-semibold text-white">
            {search ? "No matching projects" : "No projects yet"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            {search
              ? "Try another project name or repository URL."
              : "Add your first GitHub repository to start managing its security posture."}
          </p>

          {!search && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <Plus size={17} />
              Add Your First Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-slate-800 bg-[#111c2e] p-5 transition hover:border-slate-600"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-500/10 p-3">
                    <FolderGit2
                      size={23}
                      className="text-blue-400"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-white">
                      {project.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Project #{project.id}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                  Registered
                </span>
              </div>

              <div className="mt-5 rounded-lg border border-slate-800 bg-[#0b1120] p-3">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <GitBranch size={15} />
                  Repository
                </div>

                <a
                  href={project.repository_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 flex items-center gap-2 break-all text-sm text-blue-400 transition hover:text-blue-300"
                >
                  <span>{project.repository_url}</span>
                  <ExternalLink
                    size={14}
                    className="shrink-0"
                  />
                </a>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Created: {formatDate(project.created_at)}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleEdit(project)}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(project)}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-red-500 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Projects;