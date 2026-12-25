
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileText,
  CheckCircle2,
  RotateCcw,
  XCircle,
  MessageSquare,
  Search,
  Clock3,
  Download,
  X,
  ClipboardCheck,
  Sparkles,
  RefreshCw,
  ArrowUpRight,
  FileCheck2,
  AlertCircle,
  Filter,
  UserRound,
  CalendarDays,
  Paperclip,
  Eye,
  Target,
  Send,
  Trophy
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import Modal from "../components/Modal";

const statusConfig = {
  submitted: {
    label: "Pending review",
    color: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500"
  },
  approved: {
    label: "Approved",
    color: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500"
  },
  revision: {
    label: "Needs revision",
    color: "bg-orange-50 text-orange-700",
    dot: "bg-orange-500"
  },
  rejected: {
    label: "Rejected",
    color: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500"
  }
};

const filters = [
  { label: "All submissions", value: "all", icon: FileText },
  { label: "Pending", value: "submitted", icon: Clock3 },
  { label: "Approved", value: "approved", icon: CheckCircle2 },
  { label: "Revision", value: "revision", icon: RotateCcw },
  { label: "Rejected", value: "rejected", icon: XCircle }
];

const apiBase =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

function StatCard({ label, value, description, icon: Icon, color, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -5 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-slate-200/60"
    >
      <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-[0.07] transition-transform duration-500 group-hover:scale-150 ${color.bg}`} />

      <div className="relative flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <div className={`grid h-11 w-11 place-items-center rounded-xl ${color.icon}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="relative mt-5">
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

      <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500 group-hover:w-full" />
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.submitted;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${config.color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function SubmissionCard({ item, admin, onReview, index }) {
  const date = item.createdAt
    ? new Date(item.createdAt).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      })
    : "Date unavailable";

  const attachmentUrl = item.file?.filename
    ? `${apiBase}/uploads/${encodeURIComponent(item.file.filename)}`
    : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      whileHover={{ y: -3 }}
      className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/40"
    >
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 transition-transform group-hover:scale-105">
              <FileCheck2 size={22} />
            </div>

            <div className="min-w-0">
              <h3 className="break-words text-lg font-extrabold text-slate-900 transition-colors group-hover:text-indigo-700">
                {item.task?.title || "Task submission"}
              </h3>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                {admin && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                    <UserRound size={13} />
                    {item.intern?.name || "Intern"}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} />
                  {date}
                </span>
              </div>
            </div>
          </div>

          <StatusBadge status={item.status} />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center gap-2">
            <MessageSquare size={14} className="text-indigo-500" />
            <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-slate-400">
              Work description
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
              {item.message || "No description provided."}
            </p>
          </div>
        </div>

        {attachmentUrl && (
          <div className="mt-4">
            <a
              href={attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="group/file flex items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3 transition hover:border-indigo-300 hover:bg-indigo-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-indigo-600 shadow-sm">
                  <Paperclip size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-indigo-900">
                    {item.file.originalName || "Submission attachment"}
                  </p>
                  <p className="mt-1 text-[10px] font-medium text-indigo-500">
                    Attached file · Open to view
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1 text-xs font-bold text-indigo-600">
                <Eye size={15} />
                <span className="hidden sm:inline">Open</span>
                <ArrowUpRight size={14} />
              </div>
            </a>
          </div>
        )}

        {item.feedback && (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-3">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-white text-violet-600 shadow-sm">
                <MessageSquare size={14} />
              </div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                Supervisor feedback
              </p>
            </div>
            <div className="p-4">
              <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                {item.feedback}
              </p>
            </div>
          </div>
        )}

        {admin && item.status === "submitted" && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-600">
              <Clock3 size={15} />
              Awaiting your review
            </div>

            <button
              onClick={() => onReview(item)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
            >
              <ClipboardCheck size={16} />
              Review submission
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}

        {!admin && item.status === "submitted" && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-700">
            <Clock3 size={15} />
            Your work is waiting for supervisor review.
          </div>
        )}

        {!admin && item.status === "approved" && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            <Trophy size={15} />
            Congratulations! Your work has been approved.
          </div>
        )}

        {!admin && item.status === "revision" && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-xs font-semibold text-orange-700">
            <RotateCcw size={15} />
            Your supervisor has requested improvements.
          </div>
        )}

        {!admin && item.status === "rejected" && (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            <XCircle size={15} />
            This submission was rejected.
          </div>
        )}
      </div>
    </motion.article>
  );
}

export default function Submissions() {
  const { user } = useAuth();
  const admin = user?.role === "admin";

  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);

    try {
      const response = await api.get("/submissions");
      setItems(response.data.submissions || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load submissions");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (status) => {
    if (!selected) return;

    setBusy(true);

    try {
      await api.patch(`/submissions/${selected._id}/review`, {
        status,
        feedback
      });

      toast.success(
        status === "approved"
          ? "Submission approved successfully!"
          : status === "revision"
            ? "Revision requested successfully!"
            : "Submission rejected."
      );

      setSelected(null);
      setFeedback("");
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Review failed");
    } finally {
      setBusy(false);
    }
  };

  const count = (status) =>
    items.filter((item) => item.status === status).length;

  const filteredItems = useMemo(() => {
    const query = search.toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        item.task?.title?.toLowerCase().includes(query) ||
        item.intern?.name?.toLowerCase().includes(query) ||
        item.message?.toLowerCase().includes(query) ||
        item.feedback?.toLowerCase().includes(query);

      const matchesFilter = filter === "all" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, filter]);

  const stats = [
    {
      label: "Total submissions",
      value: items.length,
      description: "All received work",
      icon: FileText,
      color: { bg: "bg-indigo-500", icon: "bg-indigo-50 text-indigo-600" }
    },
    {
      label: "Pending review",
      value: count("submitted"),
      description: "Awaiting your decision",
      icon: Clock3,
      color: { bg: "bg-amber-500", icon: "bg-amber-50 text-amber-600" }
    },
    {
      label: "Approved",
      value: count("approved"),
      description: "Successfully accepted",
      icon: CheckCircle2,
      color: { bg: "bg-emerald-500", icon: "bg-emerald-50 text-emerald-600" }
    },
    {
      label: "Needs revision",
      value: count("revision"),
      description: "Requires improvement",
      icon: RotateCcw,
      color: { bg: "bg-orange-500", icon: "bg-orange-50 text-orange-600" }
    }
  ];

  const approvedRate = items.length
    ? Math.round((count("approved") / items.length) * 100)
    : 0;

  return (
    <div className="space-y-7 pb-8">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-600">
            <span className="h-2 w-2 rounded-full bg-violet-500 shadow-[0_0_10px_rgba(139,92,246,0.6)]" />
            InternFlow Deliverables
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {admin ? "Submission Reviews" : "My Submissions"}
            <span className="text-violet-600">.</span>
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            {admin
              ? "Review intern deliverables, provide meaningful feedback and recognize great work."
              : "Keep track of your submitted assignments, supervisor feedback and achievements."}
          </p>
        </div>

        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600 disabled:opacity-50"
          title="Refresh submissions"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative isolate overflow-hidden rounded-3xl bg-[#11152e] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8"
      >
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.55),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(37,99,235,0.35),transparent_55%)]" />
        <div className="absolute -right-16 -top-28 -z-10 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -right-5 -top-16 -z-10 h-52 w-52 rounded-full border border-white/10" />
        <div className="absolute bottom-0 left-1/3 -z-10 h-36 w-36 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-200 backdrop-blur">
              <Sparkles size={13} />
              {admin ? "Quality and performance" : "Your achievements"}
            </div>

            <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              {admin
                ? "Every great submission deserves great feedback."
                : "Your hard work deserves to be recognized."}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              {admin
                ? "Evaluate submitted assignments, guide interns with constructive feedback and maintain high-quality standards."
                : "Every submission is another step forward. Track your progress and use feedback to become better."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300">
              <span className="inline-flex items-center gap-2">
                <FileCheck2 size={15} className="text-violet-300" />
                Work tracking
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="inline-flex items-center gap-2">
                <MessageSquare size={15} className="text-blue-300" />
                Feedback
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-500" />
              <span className="inline-flex items-center gap-2">
                <Trophy size={15} className="text-emerald-300" />
                Recognition
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-md md:min-w-[190px] md:flex-col md:items-center md:justify-center">
            <div className="relative grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-600 p-[3px] shadow-lg shadow-violet-950/30">
              <div className="grid h-full w-full place-items-center rounded-full bg-[#171b39]">
                <Trophy size={30} className="text-violet-200" />
              </div>
            </div>
            <div className="md:text-center">
              <p className="text-3xl font-extrabold">{approvedRate}%</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Approval rate
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-slate-900">Submission overview</h2>
          <p className="mt-1 text-xs text-slate-400">
            Your submission activity at a glance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <StatCard key={stat.label} {...stat} index={index} />
          ))}
        </div>
      </section>

      {/* Search and filters */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-50">
            <Search size={18} className="shrink-0 text-slate-400" />
            <input
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              placeholder="Search task, intern, feedback or submission..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-slate-400 transition hover:text-rose-500"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <span className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700 lg:self-auto">
            <Filter size={14} />
            {filteredItems.length} results
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {filters.map((item) => {
            const Icon = item.icon;
            const active = filter === item.value;
            const total = item.value === "all" ? items.length : count(item.value);

            return (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all duration-200 ${
                  active
                    ? "bg-[#171b39] text-white shadow-lg shadow-slate-300/50"
                    : "border border-slate-200 bg-white text-slate-500 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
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

      {/* Submission directory */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-violet-50 text-violet-600">
                <ClipboardCheck size={17} />
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {admin ? "Review center" : "Submission history"}
              </h2>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {admin
                ? "Review and manage all intern deliverables."
                : "Your submitted work and supervisor decisions."}
            </p>
          </div>

          <span className="text-xs font-semibold text-slate-400">
            {filteredItems.length} submissions
          </span>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="h-5 w-48 animate-pulse rounded-lg bg-slate-100" />
                <div className="mt-5 h-24 animate-pulse rounded-xl bg-slate-50" />
              </div>
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item, index) => (
                <SubmissionCard
                  key={item._id}
                  item={item}
                  admin={admin}
                  index={index}
                  onReview={(submission) => {
                    setSelected(submission);
                    setFeedback(submission.feedback || "");
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"
          >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-100 text-violet-600">
              <FileText size={28} />
            </div>

            <h3 className="mt-5 text-lg font-extrabold text-slate-900">
              No submissions found
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {search || filter !== "all"
                ? "No submissions match your search. Try adjusting your filters."
                : "New submissions will appear here when interns submit their completed assignments."}
            </p>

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

      {/* Review modal */}
      <Modal
        open={!!selected}
        onClose={() => !busy && setSelected(null)}
        title="Review submission"
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-indigo-600 shadow-sm">
                  <FileCheck2 size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-indigo-900">
                    {selected.task?.title || "Task submission"}
                  </p>
                  <p className="mt-1 text-xs text-indigo-600">
                    Submitted by {selected.intern?.name || "Intern"}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Supervisor feedback
              </label>
              <textarea
                className="field min-h-32 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                placeholder="Write constructive feedback to help the intern improve..."
              />
              <p className="mt-2 text-[11px] text-slate-400">
                Explain what was done well and what could be improved.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Choose review decision
              </p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  disabled={busy}
                  onClick={() => review("approved")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 size={15} />
                  Approve
                </button>

                <button
                  disabled={busy}
                  onClick={() => review("revision")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-3 py-3 text-xs font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
                >
                  <RotateCcw size={15} />
                  Revision
                </button>

                <button
                  disabled={busy}
                  onClick={() => review("rejected")}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 py-3 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50"
                >
                  <XCircle size={15} />
                  Reject
                </button>
              </div>
            </div>

            {busy && (
              <p className="text-center text-xs font-semibold text-indigo-600">
                Saving your review...
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
