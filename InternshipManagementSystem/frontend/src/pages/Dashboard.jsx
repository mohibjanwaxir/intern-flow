
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  BriefcaseBusiness,
  ClipboardList,
  CheckCircle2,
  Clock3,
  CalendarDays,
  TrendingUp,
  Activity,
  CircleAlert,
  ArrowUpRight,
  Target,
  Sparkles,
  RefreshCw,
  Search,
  Trophy,
  Zap,
  BookOpen,
  Check,
  XCircle,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const cardStyles = {
  violet: {
    icon: "bg-violet-100 text-violet-700",
    gradient: "from-violet-500 to-indigo-600",
    glow: "hover:shadow-violet-100"
  },
  blue: {
    icon: "bg-blue-100 text-blue-700",
    gradient: "from-blue-500 to-cyan-500",
    glow: "hover:shadow-blue-100"
  },
  amber: {
    icon: "bg-amber-100 text-amber-700",
    gradient: "from-amber-400 to-orange-500",
    glow: "hover:shadow-amber-100"
  },
  green: {
    icon: "bg-emerald-100 text-emerald-700",
    gradient: "from-emerald-400 to-teal-500",
    glow: "hover:shadow-emerald-100"
  }
};

function AnimatedNumber({ value }) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return <span>{value ?? "—"}</span>;
  }

  return (
    <motion.span
      key={number}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {number.toLocaleString()}
    </motion.span>
  );
}

function StatCard({ title, value, icon: Icon, color, index, subtitle }) {
  const style = cardStyles[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
      whileHover={{ y: -5 }}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl ${style.glow}`}
    >
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-slate-50 transition-transform duration-500 group-hover:scale-150" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            {title}
          </p>

          <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
            <AnimatedNumber value={value} />
          </h3>

          <p className="mt-2 text-[11px] text-slate-400">
            {subtitle}
          </p>
        </div>

        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${style.icon} transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110`}>
          <Icon size={22} strokeWidth={2} />
        </div>
      </div>

      <div className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
          className={`h-full rounded-full bg-gradient-to-r ${style.gradient}`}
        />
      </div>
    </motion.div>
  );
}

function ProgressBar({ label, value, total, color }) {
  const percentage = total
    ? Math.min(100, Math.max(0, (value / total) * 100))
    : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-600">
          {label}
        </span>

        <span className="text-xs font-bold text-slate-800">
          {value}
          <span className="font-normal text-slate-400"> / {total}</span>
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full rounded-full ${color}`}
        />
      </div>

      <p className="mt-1.5 text-right text-[10px] font-medium text-slate-400">
        {percentage.toFixed(0)}%
      </p>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "pending")
    .toLowerCase()
    .replaceAll("_", " ");

  const styles = {
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
    submitted: "bg-blue-50 text-blue-700 ring-blue-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    "in progress": "bg-violet-50 text-violet-700 ring-violet-200",
    "in review": "bg-indigo-50 text-indigo-700 ring-indigo-200"
  };

  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ring-1 ring-inset ${styles[normalized] || styles.pending}`}>
      {normalized}
    </span>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex justify-between">
        <div>
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="mt-5 h-9 w-20 rounded bg-slate-200" />
        </div>
        <div className="h-12 w-12 rounded-2xl bg-slate-200" />
      </div>
      <div className="mt-6 h-1.5 rounded bg-slate-100" />
    </div>
  );
}

function PerformanceRing({ percentage, loading, admin }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const safePercentage = Math.min(100, Math.max(0, percentage || 0));

  return (
    <div className="relative h-52 w-52 shrink-0">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="#eef0f7"
          strokeWidth="13"
        />

        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="url(#performanceGradient)"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{
            strokeDashoffset: circumference * (1 - safePercentage / 100)
          }}
          transition={{ duration: 1.3, ease: "easeOut" }}
        />

        <defs>
          <linearGradient id="performanceGradient">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.p
          key={safePercentage}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl font-extrabold tracking-tight text-slate-900"
        >
          {loading ? "—" : `${safePercentage}%`}
        </motion.p>

        <p className="mt-1 text-[11px] font-semibold text-slate-400">
          {admin ? "Approval rate" : "Completed"}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const admin = user?.role === "admin";

  const [data, setData] = useState(null);
  const [examResults, setExamResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [examLoading, setExamLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const stats = data?.stats || {};

  const loadDashboard = useCallback(async () => {
    try {
      const response = await api.get(
        admin ? "/dashboard/admin" : "/dashboard/intern"
      );

      setData(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [admin]);

  const loadExamResults = useCallback(async () => {
    if (!admin) return;

    try {
      setExamLoading(true);

      const response = await api.get("/exams/results");
      setExamResults(response.data.results || []);
    } catch (err) {
      console.error("Could not load exam analytics:", err);
    } finally {
      setExamLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    loadDashboard();
    loadExamResults();

    const interval = setInterval(() => {
      loadDashboard();
      loadExamResults();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadDashboard, loadExamResults, refreshKey]);

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshKey((current) => current + 1);
  };

  const cards = admin
    ? [
        ["Total Interns", stats.totalInterns, Users, "violet", "Registered interns"],
        ["Active Interns", stats.activeInterns, BriefcaseBusiness, "blue", "Currently active"],
        ["Open Tasks", stats.pendingTasks, ClipboardList, "amber", "Awaiting completion"],
        ["Approved Tasks", stats.approvedTasks, CheckCircle2, "green", "Successfully approved"]
      ]
    : [
        ["Assigned Tasks", stats.totalTasks, ClipboardList, "violet", "Your total assignments"],
        ["Approved Tasks", stats.approvedTasks, CheckCircle2, "green", "Successfully completed"],
        ["Tasks To Do", stats.pendingTasks, Clock3, "amber", "Awaiting action"],
        ["Completion", `${stats.percentage || 0}%`, TrendingUp, "blue", "Your task progress"]
      ];

  const recentTasks = admin ? data?.recentTasks : data?.tasks;

  const filteredTasks = useMemo(() => {
    if (!recentTasks) return [];

    return recentTasks.filter((task) =>
      String(task.title || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [recentTasks, search]);

  const totalTasks = stats.totalTasks || 0;
  const approvedTasks = stats.approvedTasks || 0;
  const pendingTasks = stats.pendingTasks || 0;

  const percentage = admin
    ? totalTasks
      ? Math.round((approvedTasks / totalTasks) * 100)
      : 0
    : Number(stats.percentage || 0);

  const totalExams = examResults.length;

  const averageExamScore = totalExams
    ? Math.round(
        examResults.reduce(
          (sum, result) => sum + Number(result.percentage || 0),
          0
        ) / totalExams
      )
    : 0;

  const passedExams = examResults.filter((result) => result.passed).length;

  const examPassRate = totalExams
    ? Math.round((passedExams / totalExams) * 100)
    : 0;

  const date = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const greeting = new Date().getHours() < 12
    ? "Good morning"
    : new Date().getHours() < 18
      ? "Good afternoon"
      : "Good evening";

  const quickActions = admin
    ? [
        { label: "Manage Interns", icon: Users, path: "/interns", color: "bg-violet-50 text-violet-600" },
        { label: "Create Tasks", icon: ClipboardList, path: "/tasks", color: "bg-blue-50 text-blue-600" },
        { label: "Manage Exams", icon: BookOpen, path: "/exams", color: "bg-amber-50 text-amber-600" },
        { label: "View Projects", icon: Target, path: "/projects", color: "bg-emerald-50 text-emerald-600" }
      ]
    : [
        { label: "My Tasks", icon: ClipboardList, path: "/tasks", color: "bg-violet-50 text-violet-600" },
        { label: "Take Exams", icon: BookOpen, path: "/exams", color: "bg-blue-50 text-blue-600" },
        { label: "My Projects", icon: Target, path: "/projects", color: "bg-amber-50 text-amber-600" },
        { label: "Performance", icon: TrendingUp, path: "/performance", color: "bg-emerald-50 text-emerald-600" }
      ];

  return (
    <div className="min-h-screen space-y-8 bg-[#f6f7fc] p-4 sm:p-6 lg:p-8">

      {/* Welcome section */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#17143d] via-[#352b88] to-[#675cf0] p-6 text-white shadow-xl shadow-indigo-200/40 sm:p-9"
      >
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
        <div className="absolute -bottom-36 right-40 h-80 w-80 rounded-full bg-violet-300/10 blur-2xl" />
        <div className="absolute right-10 top-10 h-24 w-24 rounded-full bg-white/5 blur-xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[1.5px] text-indigo-100 backdrop-blur-md">
              <Sparkles size={14} />
              {admin ? "Administration workspace" : "Your personal workspace"}
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {greeting}, {user?.name?.split(" ")[0] || "there"}!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-indigo-100/90">
              {admin
                ? "Your internship program at a glance. Monitor your team, manage assignments and keep everything moving forward."
                : "Your professional journey continues here. Stay on top of your assignments, track your achievements and build your future."}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => navigate(admin ? "/interns" : "/tasks")}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
              >
                {admin ? "Manage workspace" : "View my tasks"}
                <ArrowUpRight size={16} />
              </button>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-60"
              >
                <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
                Refresh data
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl lg:self-center">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-white/15">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-200">
                Today
              </p>
              <p className="mt-1 text-xs font-bold text-white">
                {date}
              </p>
              <p className="mt-1 text-[10px] text-indigo-200">
                InternFlow workspace
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Error message */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <div className="flex items-center gap-3">
            <CircleAlert size={19} />
            {error}
          </div>
          <button
            onClick={handleRefresh}
            className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700 shadow-sm hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
              Performance overview
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Your workspace at a glance
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-[10px] font-bold text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            LIVE DATA
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {loading
            ? [1, 2, 3, 4].map((item) => <LoadingCard key={item} />)
            : cards.map(([title, value, icon, color, subtitle], index) => (
                <StatCard
                  key={title}
                  title={title}
                  value={value ?? "—"}
                  icon={icon}
                  color={color}
                  index={index}
                  subtitle={subtitle}
                />
              ))}
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Quick access
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Jump straight to the tools you use most
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {quickActions.map((action, index) => {
            const Icon = action.icon;

            return (
              <motion.button
                key={action.path}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(action.path)}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-lg sm:p-5"
              >
                <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${action.color} transition-transform group-hover:scale-110`}>
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {action.label}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Open section
                  </p>
                </div>

                <ChevronRight size={16} className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Performance and task summary */}
      <section className="grid gap-5 xl:grid-cols-5">

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {admin ? "Program performance" : "Your performance"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {admin ? "Overall task approval rate" : "Your task completion progress"}
              </p>
            </div>

            <div className="grid h-11 w-11 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <Activity size={21} />
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
            <PerformanceRing
              percentage={percentage}
              loading={loading}
              admin={admin}
            />

            <div className="grid w-full max-w-xs grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-blue-100 text-blue-700">
                  <ClipboardList size={18} />
                </div>
                <p className="text-[10px] font-semibold text-slate-500">
                  Total tasks
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {loading ? "—" : totalTasks}
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 p-4">
                <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Check size={18} />
                </div>
                <p className="text-[10px] font-semibold text-emerald-700">
                  Approved
                </p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-800">
                  {loading ? "—" : approvedTasks}
                </p>
              </div>

              <div className="col-span-2 rounded-2xl bg-amber-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold text-amber-700">
                      Awaiting action
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-amber-800">
                      {loading ? "—" : pendingTasks}
                    </p>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
                    <Clock3 size={19} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-sm xl:col-span-2"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Task breakdown
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Current task status
              </p>
            </div>
            <Target size={21} className="text-violet-600" />
          </div>

          <div className="mt-8 space-y-7">
            <ProgressBar
              label="Approved tasks"
              value={approvedTasks}
              total={totalTasks}
              color="bg-gradient-to-r from-emerald-400 to-teal-500"
            />

            <ProgressBar
              label="Awaiting action"
              value={pendingTasks}
              total={totalTasks}
              color="bg-gradient-to-r from-amber-400 to-orange-500"
            />
          </div>

          <div className="mt-8 rounded-2xl bg-gradient-to-br from-[#f1efff] to-[#f8f7ff] p-4">
            <div className="flex items-center gap-2 text-violet-700">
              <Zap size={17} />
              <p className="text-xs font-bold">
                {admin ? "Keep your team moving" : "Keep growing"}
              </p>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-violet-700/80">
              {admin
                ? "Keep assignments organized and review submissions regularly."
                : "Stay consistent with your tasks and continue developing your skills."}
            </p>
          </div>
        </motion.div>
      </section>

      {/* Admin exam analytics */}
      {admin && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Examination analytics
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Monitor exam attempts and intern performance
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Exam attempts",
                value: examLoading ? "..." : totalExams,
                icon: BookOpen,
                color: "bg-blue-50 text-blue-700"
              },
              {
                title: "Average score",
                value: examLoading ? "..." : `${averageExamScore}%`,
                icon: TrendingUp,
                color: "bg-violet-50 text-violet-700"
              },
              {
                title: "Pass rate",
                value: examLoading ? "..." : `${examPassRate}%`,
                icon: Trophy,
                color: "bg-emerald-50 text-emerald-700"
              }
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.div
                  key={item.title}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500">
                      {item.title}
                    </p>
                    <div className={`grid h-10 w-10 place-items-center rounded-xl ${item.color}`}>
                      <Icon size={19} />
                    </div>
                  </div>
                  <p className="mt-4 text-3xl font-extrabold text-slate-900">
                    {item.value}
                  </p>
                </motion.div>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Latest examination results
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Recent intern examination performance
                </p>
              </div>
              <Trophy size={20} className="text-violet-600" />
            </div>

            {examLoading ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Loading examination results...
              </div>
            ) : examResults.length ? (
              <div className="divide-y divide-slate-100">
                {examResults.slice(0, 5).map((result, index) => (
                  <div
                    key={result._id || index}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-slate-50 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700">
                        <BookOpen size={18} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-800">
                          {result.internName || "Unknown intern"}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-slate-400">
                          {result.examTitle || "Examination"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-slate-800">
                        {result.percentage ?? 0}%
                      </span>
                      <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${result.passed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {result.passed ? "Passed" : "Failed"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-10 text-center">
                <BookOpen size={28} className="mx-auto text-slate-300" />
                <p className="mt-3 text-xs font-semibold text-slate-600">
                  No exam results yet
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Submitted exam results will appear here.
                </p>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* Recent tasks */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {admin ? "Recent task activity" : "My recent tasks"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Latest assignments and their current status
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-10 min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 focus-within:border-violet-300 focus-within:ring-2 focus-within:ring-violet-100">
              <Search size={15} className="shrink-0 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-slate-400 sm:w-36"
              />
            </div>

            <button
              onClick={() => navigate("/tasks")}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-600 px-4 text-xs font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700"
            >
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filteredTasks.length ? (
          <div className="divide-y divide-slate-100">
            {filteredTasks.slice(0, 7).map((task, index) => (
              <motion.div
                key={task._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-violet-50/40 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-600">
                    <ClipboardList size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800 sm:text-sm">
                      {task.title}
                    </p>
                    <p className="mt-1 truncate text-[10px] text-slate-400">
                      {admin
                        ? task.assignedTo?.name || "Assigned intern"
                        : "Task deadline"}
                      {" · "}
                      {task.deadline
                        ? new Date(task.deadline).toLocaleDateString()
                        : "No deadline"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={task.status} />
                  <button
                    onClick={() => navigate("/tasks")}
                    aria-label="View tasks"
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-violet-100 hover:text-violet-700"
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-violet-50 text-violet-500">
              {search ? <Search size={26} /> : <ClipboardList size={27} />}
            </div>
            <p className="mt-4 text-sm font-bold text-slate-800">
              {search ? "No matching tasks" : "No tasks available"}
            </p>
            <p className="mt-2 max-w-xs text-xs leading-5 text-slate-400">
              {search
                ? "Try another search term."
                : "Your latest tasks will appear here when they are assigned."}
            </p>
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-4 rounded-lg bg-violet-50 px-4 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </motion.section>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-3 pb-3 text-[10px] text-slate-400">
        <p>© {new Date().getFullYear()} InternFlow · Internship Management Platform</p>
        <p className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          All systems operational
        </p>
      </footer>
    </div>
  );
}
