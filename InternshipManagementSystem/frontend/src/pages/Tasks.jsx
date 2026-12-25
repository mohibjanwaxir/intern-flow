
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  ClipboardList,
  CalendarDays,
  UserRound,
  Trash2,
  Send,
  FileUp,
  Search,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
  Target,
  ListTodo,
  Sparkles,
  ArrowUpRight,
  RefreshCw,
  Zap,
  CircleDot,
  Timer,
  Layers3,
  FileCheck2,
  Filter,
  Paperclip,
  Flag,
  CalendarClock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Modal from "../components/Modal";
import toast from "react-hot-toast";

const statusConfig = {
  assigned: {
    label: "Assigned",
    color: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400"
  },
  "in-progress": {
    label: "In progress",
    color: "bg-blue-50 text-blue-700",
    dot: "bg-blue-500"
  },
  submitted: {
    label: "Submitted",
    color: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500"
  },
  revision: {
    label: "Revision",
    color: "bg-orange-50 text-orange-700",
    dot: "bg-orange-500"
  },
  approved: {
    label: "Approved",
    color: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500"
  },
  rejected: {
    label: "Rejected",
    color: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500"
  }
};

const priorityConfig = {
  low: {
    label: "Low",
    color: "text-slate-500 bg-slate-100",
    icon: "text-slate-400"
  },
  medium: {
    label: "Medium",
    color: "text-blue-700 bg-blue-50",
    icon: "text-blue-500"
  },
  high: {
    label: "High",
    color: "text-rose-700 bg-rose-50",
    icon: "text-rose-500"
  }
};

const filters = [
  { label: "All tasks", value: "all", icon: Layers3 },
  { label: "Assigned", value: "assigned", icon: CircleDot },
  { label: "In progress", value: "in-progress", icon: Zap },
  { label: "Submitted", value: "submitted", icon: FileCheck2 },
  { label: "Approved", value: "approved", icon: CheckCircle2 },
  { label: "Revision", value: "revision", icon: RefreshCw }
];

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  deadline: "",
  priority: "medium",
  category: "General"
};

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 }
};

function StatCard({ label, value, description, icon: Icon, accent, index }) {
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-slate-200/60"
    >
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-[0.07] transition-transform duration-500 group-hover:scale-150 ${accent.bg}`} />

      <div className="relative flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <div className={`grid h-11 w-11 place-items-center rounded-xl ${accent.icon}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="relative mt-5 flex items-end justify-between">
        <div>
          <motion.h3
            key={value}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-extrabold tracking-tight text-slate-900"
          >
            {value}
          </motion.h3>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {description}
          </p>
        </div>
        <ArrowUpRight size={18} className="mb-1 text-slate-300 transition-colors group-hover:text-indigo-500" />
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.assigned;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${config.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function PriorityBadge({ priority }) {
  const config = priorityConfig[priority] || priorityConfig.medium;

  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${config.color}`}>
      <Flag size={12} className={config.icon} />
      {config.label}
    </span>
  );
}

function TaskCard({ task, admin, onSubmit, onDelete, index }) {
  const deadline = task.deadline ? new Date(task.deadline) : null;
  const overdue = deadline && deadline < new Date() && task.status !== "approved";
  const isApproved = task.status === "approved";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
    >
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="max-w-[55%] truncate rounded-lg bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-700">
            {task.category || "General"}
          </span>
          <StatusBadge status={task.status} />
        </div>

        <div className="mt-5 flex items-start justify-between gap-3">
          <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
            {task.title}
          </h3>
          <div className="mt-0.5 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-500">
            <ArrowUpRight size={18} />
          </div>
        </div>

        <p className="mt-2 min-h-[60px] line-clamp-3 text-sm leading-6 text-slate-500">
          {task.description}
        </p>

        <div className="mt-5 space-y-3 rounded-xl bg-slate-50/90 p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-indigo-500 shadow-sm">
              <CalendarDays size={16} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Deadline
              </p>
              <p className={`mt-0.5 text-xs font-semibold ${overdue ? "text-rose-600" : "text-slate-700"}`}>
                {deadline ? deadline.toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "short",
                  year: "numeric"
                }) : "Not specified"}
                {overdue && " · Overdue"}
              </p>
            </div>
          </div>

          {admin && (
            <div className="flex items-center gap-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-blue-500 shadow-sm">
                <UserRound size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Assigned to
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">
                  {task.assignedTo?.name || "Intern"}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3">
            <span className="text-xs font-medium text-slate-500">Priority</span>
            <PriorityBadge priority={task.priority} />
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-4 mt-5">
          {!admin && !isApproved && (
            <button
              onClick={() => onSubmit(task)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-3 text-xs font-bold text-white shadow-md shadow-indigo-200 transition hover:from-indigo-700 hover:to-violet-700 active:scale-[0.98]"
            >
              <Send size={15} />
              Submit work
            </button>
          )}

          {!admin && isApproved && (
            <div className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-700">
              <CheckCircle2 size={16} />
              Successfully approved
            </div>
          )}

          {admin && (
            <>
              <div className="flex flex-1 items-center gap-2 text-xs font-medium text-slate-400">
                <Clock3 size={15} />
                Assignment
              </div>
              <button
                onClick={() => onDelete(task._id)}
                title="Delete task"
                className="inline-flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function Tasks() {
  const { user } = useAuth();
  const admin = user?.role === "admin";

  const [tasks, setTasks] = useState([]);
  const [interns, setInterns] = useState([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    try {
      const response = await api.get("/tasks");
      setTasks(response.data.tasks || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load tasks");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();

    if (admin) {
      api.get("/users")
        .then((response) => setInterns(response.data.users || []))
        .catch(() => toast.error("Could not load interns"));
    }
  }, [admin, load]);

  const create = async (event) => {
    event.preventDefault();
    setBusy(true);

    try {
      await api.post("/tasks", form);
      toast.success("Task assigned successfully!");
      setOpen(false);
      setForm(initialForm);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create task");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!selected) return;

    setBusy(true);

    try {
      const formData = new FormData();
      formData.append("taskId", selected._id);
      formData.append("message", message);

      if (file) formData.append("file", file);

      await api.post("/submissions", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("Your work has been submitted!");
      setSelected(null);
      setMessage("");
      setFile(null);
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Submission failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await api.delete(`/tasks/${id}`);
      toast.success("Task deleted successfully");
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const query = search.toLowerCase();

      const matchesSearch =
        task.title?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query);

      const matchesFilter = filter === "all" || task.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const count = (status) =>
    tasks.filter((task) => task.status === status).length;

  const stats = [
    {
      label: "Total tasks",
      value: tasks.length,
      description: "All assignments",
      icon: ClipboardList,
      accent: { bg: "bg-indigo-500", icon: "bg-indigo-50 text-indigo-600" }
    },
    {
      label: "In progress",
      value: count("in-progress"),
      description: "Currently being worked on",
      icon: Zap,
      accent: { bg: "bg-blue-500", icon: "bg-blue-50 text-blue-600" }
    },
    {
      label: "Submitted",
      value: count("submitted"),
      description: "Awaiting review",
      icon: AlertCircle,
      accent: { bg: "bg-amber-500", icon: "bg-amber-50 text-amber-600" }
    },
    {
      label: "Approved",
      value: count("approved"),
      description: "Successfully completed",
      icon: CheckCircle2,
      accent: { bg: "bg-emerald-500", icon: "bg-emerald-50 text-emerald-600" }
    }
  ];

  const completedPercentage = tasks.length
    ? Math.round((count("approved") / tasks.length) * 100)
    : 0;

  return (
    <div className="space-y-7 pb-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-indigo-600">
            <span className="h-2 w-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]" />
            InternFlow Workspace
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {admin ? "Task Management" : "My Tasks"}
            <span className="text-indigo-600">.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            {admin
              ? "Create assignments, manage deadlines and keep your team moving forward."
              : "Your work, your goals, your progress. Make every assignment count."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => load(true)}
            disabled={refreshing}
            className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
            title="Refresh tasks"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          </button>

          {admin && (
            <button
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200 active:translate-y-0 sm:px-5"
            >
              <Plus size={18} />
              <span>New task</span>
            </button>
          )}
        </div>
      </div>

      {/* Hero banner */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative isolate overflow-hidden rounded-3xl bg-[#11152e] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8"
      >
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.55),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(37,99,235,0.35),transparent_55%)]" />
        <div className="absolute -right-20 -top-32 -z-10 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-10 -top-20 -z-10 h-60 w-60 rounded-full border border-white/10" />
        <div className="absolute bottom-0 right-1/4 -z-10 h-32 w-32 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-200 backdrop-blur">
              <Sparkles size={13} />
              {admin ? "Team productivity" : "Your personal workspace"}
            </div>

            <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              {admin
                ? "Great work starts with great assignments."
                : "Turn today's tasks into tomorrow's achievements."}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              {admin
                ? "Keep your team focused, organize responsibilities and turn progress into measurable results."
                : "Stay focused, meet your deadlines and build a portfolio of work you're proud to show."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400" />
                Track progress
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="inline-flex items-center gap-2">
                <CalendarClock size={15} className="text-indigo-300" />
                Meet deadlines
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="inline-flex items-center gap-2">
                <Target size={15} className="text-violet-300" />
                Reach goals
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-md md:min-w-[190px] md:flex-col md:items-center md:justify-center">
            <div className="relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-600 p-[3px] shadow-lg shadow-violet-950/30">
              <div className="grid h-full w-full place-items-center rounded-full bg-[#171b39]">
                <Target size={31} className="text-indigo-200" />
              </div>
            </div>
            <div className="md:text-center">
              <p className="text-3xl font-extrabold">{completedPercentage}%</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Completion rate
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Overview</h2>
            <p className="mt-1 text-xs text-slate-400">Your task activity at a glance</p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Live statistics
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <StatCard key={stat.label} {...stat} index={index} />
          ))}
        </div>
      </section>

      {/* Search and filter */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-50">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks, categories or interns..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-slate-400 transition hover:text-rose-500">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Filter size={15} />
              Showing
            </span>
            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
              {filteredTasks.length} of {tasks.length} tasks
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {filters.map((item) => {
            const Icon = item.icon;
            const active = filter === item.value;
            const total = item.value === "all" ? tasks.length : count(item.value);

            return (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#171b39] text-white shadow-lg shadow-slate-300/50"
                    : "border border-slate-200 bg-white text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                }`}
              >
                <Icon size={14} />
                {item.label}
                <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-400"}`}>
                  {total}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Task directory */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
                <ListTodo size={17} />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {admin ? "Assignment directory" : "Your assignments"}
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {admin
                ? "Every assignment, organized in one place."
                : "Everything you need to stay on top of your work."}
            </p>
          </div>

          <span className="text-xs font-semibold text-slate-400">
            {filteredTasks.length} results
          </span>
        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5">
                <div className="h-5 w-24 animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-6 h-6 w-3/4 animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-3 h-4 w-full animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-2 h-4 w-2/3 animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-7 h-24 animate-pulse rounded-xl bg-slate-50" />
              </div>
            ))}
          </div>
        ) : filteredTasks.length > 0 ? (
          <motion.div layout className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task, index) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  admin={admin}
                  index={index}
                  onSubmit={setSelected}
                  onDelete={remove}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
          >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600">
              <ClipboardList size={29} />
            </div>
            <h3 className="mt-5 text-lg font-extrabold text-slate-900">
              No tasks found
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {search || filter !== "all"
                ? "We couldn't find any assignments matching your search. Try changing your filters."
                : "Your workspace is ready. New assignments will appear here."}
            </p>
            {admin && !search && filter === "all" && (
              <button
                onClick={() => setOpen(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create first task
              </button>
            )}
            {(search || filter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </motion.div>
        )}
      </section>

      {/* Create task modal */}
      <Modal
        open={open}
        onClose={() => !busy && setOpen(false)}
        title="Create and assign task"
      >
        <form onSubmit={create} className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
            <div className="flex items-center gap-2 text-indigo-800">
              <Sparkles size={17} />
              <p className="text-sm font-bold">Create a new assignment</p>
            </div>
            <p className="mt-1 text-xs leading-5 text-indigo-600">
              Add the task details, choose an intern and set a deadline.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Task title *</label>
            <input
              className="field focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              required
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="e.g. Build a responsive portfolio"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Description *</label>
            <textarea
              className="field min-h-28 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Describe the assignment and expected deliverables..."
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Assign to intern *</label>
            <select
              className="field focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              required
              value={form.assignedTo}
              onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}
            >
              <option value="">Select an intern</option>
              {interns.map((intern) => (
                <option key={intern._id} value={intern._id}>
                  {intern.name} — {intern.email}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">Deadline *</label>
              <input
                className="field focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={form.deadline}
                onChange={(event) => setForm({ ...form, deadline: event.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">Priority</label>
              <select
                className="field focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Category</label>
            <input
              className="field focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              placeholder="e.g. Web Development"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={16} />
              {busy ? "Creating..." : "Create assignment"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Submission modal */}
      <Modal
        open={!!selected}
        onClose={() => !busy && setSelected(null)}
        title={`Submit: ${selected?.title || ""}`}
      >
        <form onSubmit={submit} className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
            <div className="flex items-center gap-2 text-indigo-800">
              <FileCheck2 size={17} />
              <p className="text-sm font-bold">Submit your completed work</p>
            </div>
            <p className="mt-1 text-xs leading-5 text-indigo-600">
              Tell your supervisor what you completed and attach your work if needed.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Work description *</label>
            <textarea
              className="field min-h-32 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Explain what you completed, the tools you used and any important details..."
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold text-slate-600">Attachment (optional)</label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/50">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-white text-indigo-600 shadow-sm">
                <FileUp size={21} />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-700">
                {file ? file.name : "Choose a file to upload"}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                PDF, DOC, DOCX, ZIP, TXT, PNG or JPG · Max 10 MB
              </p>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.zip,.txt,.png,.jpg,.jpeg"
                onChange={(event) => {
                  const selectedFile = event.target.files?.[0] || null;
                  if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
                    toast.error("File size must not exceed 10 MB");
                    event.target.value = "";
                    setFile(null);
                    return;
                  }
                  setFile(selectedFile);
                }}
              />
            </label>
            {file && (
              <button
                type="button"
                onClick={() => setFile(null)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-700"
              >
                <X size={13} />
                Remove attachment
              </button>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              onClick={() => setSelected(null)}
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={16} />
              {busy ? "Submitting..." : "Submit assignment"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
