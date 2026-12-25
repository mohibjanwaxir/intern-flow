
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  FolderKanban,
  Search,
  CalendarDays,
  Users,
  Edit3,
  Trash2,
  X,
  Target,
  MessageSquare,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Clock3,
  ArrowUpRight,
  Loader2,
  Filter,
  Layers3
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  title: "",
  description: "",
  objectives: "",
  teamMembers: [],
  deadline: "",
  priority: "medium",
  status: "planned",
  progress: 0
};

const statusStyles = {
  planned: "bg-slate-100 text-slate-700 border-slate-200",
  "in-progress": "bg-blue-50 text-blue-700 border-blue-100",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  "on-hold": "bg-amber-50 text-amber-700 border-amber-100"
};

const priorityStyles = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-amber-50 text-amber-700",
  high: "bg-rose-50 text-rose-700"
};

const formatDate = (date) => {
  if (!date) return "No deadline";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

function StatCard({ label, value, icon: Icon, color, subtitle, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-lg hover:shadow-indigo-100/40"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-800">
            {value}
          </h3>
          <p className="mt-2 text-[11px] text-slate-400">{subtitle}</p>
        </div>

        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${statusStyles[status] || statusStyles.planned}`}>
      {(status || "planned").replace("-", " ")}
    </span>
  );
}

function ProgressBar({ value }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
      />
    </div>
  );
}

export default function Projects() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [projects, setProjects] = useState([]);
  const [interns, setInterns] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [updateMessage, setUpdateMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState(initialForm);

  const loadProjects = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const response = await api.get("/projects");
      setProjects(response.data.projects || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load projects."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadInterns = useCallback(async () => {
    if (!isAdmin) return;

    try {
      const response = await api.get("/users");
      setInterns(
        (response.data.users || []).filter(item => item.role === "intern")
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load interns."
      );
    }
  }, [isAdmin]);

  useEffect(() => {
    loadProjects();
    loadInterns();
  }, [loadProjects, loadInterns]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return projects.filter(project => {
      const matchesSearch =
        (project.title || "").toLowerCase().includes(query) ||
        (project.description || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const completedCount = projects.filter(
    project => project.status === "completed"
  ).length;

  const activeCount = projects.filter(
    project => project.status === "in-progress"
  ).length;

  const averageProgress = projects.length
    ? Math.round(
        projects.reduce(
          (total, project) => total + (Number(project.progress) || 0),
          0
        ) / projects.length
      )
    : 0;

  const change = (e) => {
    const { name, value } = e.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const addProject = () => {
    setEditing(null);
    setForm({ ...initialForm });
    setOpen(true);
  };

  const editProject = (project) => {
    setEditing(project);

    setForm({
      title: project.title || "",
      description: project.description || "",
      objectives: (project.objectives || []).join("\n"),
      teamMembers: (project.teamMembers || []).map(member =>
        typeof member === "object" ? member._id : member
      ),
      deadline: project.deadline
        ? project.deadline.slice(0, 10)
        : "",
      priority: project.priority || "medium",
      status: project.status || "planned",
      progress: project.progress || 0
    });

    setOpen(true);
  };

  const closeForm = () => {
    if (busy) return;
    setOpen(false);
    setEditing(null);
    setForm({ ...initialForm });
  };

  const saveProject = async (e) => {
    e.preventDefault();

    if (!form.teamMembers.length) {
      toast.error("Please assign at least one intern.");
      return;
    }

    setBusy(true);

    try {
      const payload = {
        ...form,
        objectives: form.objectives
          .split("\n")
          .map(item => item.trim())
          .filter(Boolean),
        progress: Number(form.progress)
      };

      if (editing) {
        await api.put(`/projects/${editing._id}`, payload);
        toast.success("Project updated successfully.");
      } else {
        await api.post("/projects", payload);
        toast.success("Project created successfully.");
      }

      setOpen(false);
      setEditing(null);
      setForm({ ...initialForm });
      await loadProjects();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not save project."
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await api.delete(`/projects/${id}`);
      toast.success("Project deleted successfully.");

      if (selected?._id === id) setSelected(null);

      await loadProjects();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not delete project."
      );
    }
  };

  const openDetails = async (project) => {
    try {
      const response = await api.get(`/projects/${project._id}`);
      setSelected(response.data.project);
      setUpdateMessage("");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load project details."
      );
    }
  };

  const addUpdate = async (e) => {
    e.preventDefault();

    if (!updateMessage.trim() || !selected) return;

    setBusy(true);

    try {
      await api.post(`/projects/${selected._id}/updates`, {
        message: updateMessage.trim()
      });

      toast.success("Project update added.");
      setUpdateMessage("");

      const response = await api.get(`/projects/${selected._id}`);
      setSelected(response.data.project);

      await loadProjects();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not add update."
      );
    } finally {
      setBusy(false);
    }
  };

  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "bg-indigo-50 text-indigo-600",
      subtitle: "Projects assigned"
    },
    {
      label: "In Progress",
      value: activeCount,
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
      subtitle: "Currently active"
    },
    {
      label: "Completed",
      value: completedCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      subtitle: "Successfully finished"
    },
    {
      label: "Average Progress",
      value: `${averageProgress}%`,
      icon: Target,
      color: "bg-violet-50 text-violet-600",
      subtitle: "Across all projects"
    }
  ];

  return (
    <div className="min-h-full space-y-7 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-indigo-600">
            <Sparkles size={14} />
            Project Workspace
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            My Projects
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Manage projects, assign interns and monitor team progress."
              : "Track your assigned projects and collaborate with your team."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadProjects(true)}
            disabled={loading || refreshing}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {isAdmin && (
            <button
              onClick={addProject}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Plus size={18} />
              Create Project
            </button>
          )}
        </div>
      </motion.div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => (
          <StatCard key={item.label} {...item} index={index} />
        ))}
      </div>

      {/* Progress overview */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/70 p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
              <Layers3 size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Project Overview</h2>
              <p className="mt-1 text-xs text-slate-500">
                Average progress across all projects
              </p>
            </div>
          </div>

          <span className="text-3xl font-extrabold text-indigo-700">
            {averageProgress}%
          </span>
        </div>

        <div className="mt-5">
          <ProgressBar value={averageProgress} />
        </div>

        <div className="mt-3 flex justify-between text-[11px] text-slate-500">
          <span>Project progress</span>
          <span>{completedCount} completed</span>
        </div>
      </motion.section>

      {/* Search and filter */}
      <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-10 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="relative">
          <Filter
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-9 text-sm font-medium text-slate-600 outline-none transition focus:border-indigo-500 sm:w-48"
          >
            <option value="all">All statuses</option>
            <option value="planned">Planned</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On hold</option>
          </select>
        </div>
      </section>

      {/* Project cards */}
      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {[1, 2, 3, 4].map(item => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : filteredProjects.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredProjects.map((project, index) => (
            <motion.article
              key={project._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.06, 0.3) }}
              whileHover={{ y: -4 }}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40"
            >
              <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500" />

              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <FolderKanban size={24} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-bold text-slate-900">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Created by {project.createdBy?.name || "Admin"}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={project.status} />
                </div>

                <p className="line-clamp-2 min-h-10 text-sm leading-6 text-slate-500">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${priorityStyles[project.priority] || priorityStyles.medium}`}>
                    {project.priority || "medium"} priority
                  </span>

                  <span className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                    <CalendarDays size={14} />
                    {formatDate(project.deadline)}
                  </span>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Project Progress
                    </span>
                    <span className="text-sm font-extrabold text-indigo-700">
                      {project.progress || 0}%
                    </span>
                  </div>
                  <ProgressBar value={project.progress} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Users size={16} className="text-indigo-500" />
                    {project.teamMembers?.length || 0} team members
                  </div>

                  <button
                    onClick={() => openDetails(project)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
                  >
                    View Details
                    <ArrowUpRight size={15} />
                  </button>
                </div>

                {isAdmin && (
                  <div className="flex gap-2 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => editProject(project)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-50 py-2.5 text-sm font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      <Edit3 size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteProject(project._id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-50 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-500">
            <FolderKanban size={30} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-slate-800">
            No projects found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {search || statusFilter !== "all"
              ? "Try changing your search or filter."
              : "Projects assigned to you will appear here."}
          </p>

          {isAdmin && !search && statusFilter === "all" && (
            <button
              onClick={addProject}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <Plus size={17} />
              Create Your First Project
            </button>
          )}
        </div>
      )}

      {/* Create / Edit modal */}
      <Modal
        open={open}
        onClose={closeForm}
        title={editing ? "Edit Project" : "Create New Project"}
      >
        <form
          onSubmit={saveProject}
          className="max-h-[70vh] space-y-4 overflow-y-auto pr-1"
        >
          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">
              Project Title *
            </label>
            <input
              name="title"
              value={form.title}
              onChange={change}
              required
              placeholder="Enter project title"
              className="field"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              required
              rows={3}
              placeholder="Describe the project..."
              className="field"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">
              Objectives
            </label>
            <textarea
              name="objectives"
              value={form.objectives}
              onChange={change}
              rows={3}
              placeholder={"Build the frontend\nCreate backend APIs\nTest the application"}
              className="field"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Write one objective per line.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">
              Assign Interns *
            </label>

            <select
              multiple
              value={form.teamMembers}
              onChange={e =>
                setForm(previous => ({
                  ...previous,
                  teamMembers: Array.from(
                    e.target.selectedOptions,
                    option => option.value
                  )
                }))
              }
              required
              className="field min-h-32"
            >
              {interns.map(intern => (
                <option key={intern._id} value={intern._id}>
                  {intern.name} ({intern.email})
                </option>
              ))}
            </select>

            <p className="mt-1 text-[11px] text-slate-400">
              Hold Ctrl to select multiple interns.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Deadline *
              </label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={change}
                required
                className="field"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Priority
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={change}
                className="field"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={change}
                  className="field"
                >
                  <option value="planned">Planned</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="on-hold">On Hold</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Progress: {form.progress}%
                </label>
                <input
                  type="range"
                  name="progress"
                  min="0"
                  max="100"
                  value={form.progress}
                  onChange={change}
                  className="mt-3 w-full accent-indigo-600"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={closeForm}
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              {busy
                ? "Saving..."
                : editing
                ? "Update Project"
                : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Project details modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Project Details"
      >
        {selected && (
          <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <StatusBadge status={selected.status} />
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${priorityStyles[selected.priority] || priorityStyles.medium}`}>
                  {selected.priority || "medium"} priority
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-slate-900">
                {selected.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {selected.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CalendarDays size={14} />
                  Deadline
                </div>
                <p className="mt-2 text-sm font-bold text-slate-800">
                  {formatDate(selected.deadline)}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <TrendingUp size={14} />
                  Progress
                </div>
                <p className="mt-2 text-sm font-bold text-indigo-700">
                  {selected.progress || 0}%
                </p>
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-xs font-bold text-slate-600">
                <span>Project completion</span>
                <span>{selected.progress || 0}%</span>
              </div>
              <ProgressBar value={selected.progress} />
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <Target size={17} className="text-indigo-600" />
                Project Objectives
              </h3>

              {selected.objectives?.length ? (
                <ul className="space-y-2">
                  {selected.objectives.map((objective, index) => (
                    <li
                      key={index}
                      className="flex gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-600"
                    >
                      <CheckCircle2
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-500"
                      />
                      {objective}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">
                  No objectives added.
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <Users size={17} className="text-indigo-600" />
                Team Members
              </h3>

              <div className="flex flex-wrap gap-2">
                {selected.teamMembers?.length ? (
                  selected.teamMembers.map(member => (
                    <span
                      key={member._id || member}
                      className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                    >
                      {member.name || "Team member"}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">
                    No team members assigned.
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <MessageSquare size={17} className="text-indigo-600" />
                Project Updates
              </h3>

              {selected.updates?.length ? (
                <div className="space-y-3">
                  {[...selected.updates].reverse().map(update => (
                    <div
                      key={update._id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <p className="text-sm leading-6 text-slate-700">
                        {update.message}
                      </p>
                      <p className="mt-2 text-[11px] text-slate-400">
                        {update.updatedBy?.name || "Team member"} ·{" "}
                        {formatDate(update.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-400">
                  No project updates yet.
                </div>
              )}

              <form onSubmit={addUpdate} className="mt-4 space-y-3">
                <textarea
                  value={updateMessage}
                  onChange={e => setUpdateMessage(e.target.value)}
                  rows={3}
                  placeholder="Share your project progress..."
                  className="field"
                />

                <button
                  disabled={busy || !updateMessage.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                >
                  {busy && <Loader2 size={15} className="animate-spin" />}
                  Add Update
                </button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
