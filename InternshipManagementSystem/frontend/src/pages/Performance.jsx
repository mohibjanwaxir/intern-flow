
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Award,
  CheckCircle2,
  Clock3,
  ClipboardList,
  TrendingUp,
  XCircle,
  Target,
  BookOpen,
  Trophy,
  RefreshCw,
} from "lucide-react";
import api from "../services/api";

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-[#e8eaf2] bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <h3 className="mt-3 text-3xl font-extrabold text-[#20243a]">
            {value}
          </h3>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${color}`}>
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </motion.div>
  );
}

function ProgressBar({ label, value, total, color }) {
  const percentage = total
    ? Math.min(100, Math.round((value / total) * 100))
    : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span className="font-semibold text-slate-600">{label}</span>
        <span className="font-bold text-[#20243a]">
          {value} / {total}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();

  const styles = {
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-rose-100 text-rose-700",
    submitted: "bg-blue-100 text-blue-700",
    expired: "bg-amber-100 text-amber-700",
    pending: "bg-amber-100 text-amber-700",
    "in progress": "bg-violet-100 text-violet-700",
  };

  return (
    <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${styles[normalized] || styles.pending}`}>
      {normalized}
    </span>
  );
}

export default function Performance() {
  const [data, setData] = useState(null);
  const [examData, setExamData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [examLoading, setExamLoading] = useState(true);
  const [error, setError] = useState("");
  const [examError, setExamError] = useState("");

  useEffect(() => {
    let alive = true;

    const loadPerformance = async () => {
      try {
        const response = await api.get("/dashboard/intern");

        if (alive) {
          setData(response.data);
          setError("");
        }
      } catch (err) {
        if (alive) {
          setError(
            err.response?.data?.message ||
            "Could not load performance data."
          );
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    const loadExamResults = async () => {
      try {
        const response = await api.get("/exams/my-results");

        if (alive) {
          setExamData(response.data);
          setExamError("");
        }
      } catch (err) {
        if (alive) {
          setExamError(
            err.response?.data?.message ||
            "Could not load exam results."
          );
        }
      } finally {
        if (alive) setExamLoading(false);
      }
    };

    loadPerformance();
    loadExamResults();

    return () => {
      alive = false;
    };
  }, []);

  const stats = data?.stats || {};
  const tasks = data?.tasks || [];

  const totalTasks = Number(stats.totalTasks || 0);
  const approvedTasks = Number(stats.approvedTasks || 0);
  const pendingTasks = Number(stats.pendingTasks || 0);
  const percentage = Number(stats.percentage || 0);

  const rejectedTasks = tasks.filter(
    (task) => String(task.status).toLowerCase() === "rejected"
  ).length;

  const submittedTasks = tasks.filter(
    (task) => String(task.status).toLowerCase() === "submitted"
  ).length;

  const examResults = examData?.results || [];
  const examStats = examData?.stats || {};

  const totalExams = Number(examStats.totalAttempts || 0);
  const passedExams = Number(examStats.passedExams || 0);
  const failedExams = Number(examStats.failedExams || 0);
  const averageExamPercentage = Number(
    examStats.averagePercentage || 0
  );

  if (loading) {
    return (
      <div className="space-y-5 p-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#20243a]">
              My Performance
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Track your internship progress and achievements.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-3 text-xs font-bold text-indigo-700">
            <Activity size={17} />
            Performance Overview
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#28205f] via-[#5145e5] to-[#7165f5] p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-200">
              Your progress
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              {percentage}% Completed
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100">
              Keep completing your assigned tasks to improve your internship performance.
            </p>
          </div>

          <div className="flex h-28 w-28 items-center justify-center rounded-full border-8 border-white/20 bg-white/10">
            <div className="text-center">
              <p className="text-3xl font-extrabold">{percentage}%</p>
              <p className="text-[10px] text-indigo-100">Progress</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Tasks"
          value={totalTasks}
          description="Total tasks assigned to you"
          icon={ClipboardList}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Approved Tasks"
          value={approvedTasks}
          description="Tasks successfully approved"
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          description="Tasks awaiting completion"
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Rejected Tasks"
          value={rejectedTasks}
          description="Tasks requiring improvement"
          icon={XCircle}
          color="bg-rose-50 text-rose-600"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#e8eaf2] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#20243a]">Task Progress</h2>
              <p className="mt-1 text-xs text-slate-500">
                Your task completion breakdown
              </p>
            </div>
            <TrendingUp className="text-indigo-600" size={22} />
          </div>

          <div className="space-y-7">
            <ProgressBar label="Approved" value={approvedTasks} total={totalTasks} color="bg-emerald-500" />
            <ProgressBar label="Pending" value={pendingTasks} total={totalTasks} color="bg-amber-500" />
            <ProgressBar label="Submitted" value={submittedTasks} total={totalTasks} color="bg-blue-500" />
            <ProgressBar label="Rejected" value={rejectedTasks} total={totalTasks} color="bg-rose-500" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8eaf2] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#20243a]">Exam Performance</h2>
              <p className="mt-1 text-xs text-slate-500">
                Your examination achievements
              </p>
            </div>
            <Award className="text-indigo-600" size={23} />
          </div>

          {examLoading ? (
            <div className="mt-7 space-y-3">
              <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : examError ? (
            <div className="mt-7 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              {examError}
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs font-semibold text-indigo-600">
                    Average Score
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-indigo-700">
                    {averageExamPercentage}%
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs font-semibold text-emerald-600">
                    Exams Attempted
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                    {totalExams}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-xs font-semibold text-green-600">
                    Passed
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-green-700">
                    {passedExams}
                  </p>
                </div>

                <div className="rounded-xl bg-rose-50 p-4">
                  <p className="text-xs font-semibold text-rose-600">
                    Failed
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-rose-700">
                    {failedExams}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <Trophy className="text-indigo-600" size={21} />
                <p className="text-xs text-slate-600">
                  {totalExams > 0
                    ? `You have passed ${passedExams} out of ${totalExams} exams. Keep improving!`
                    : "Your exam results will appear here after you submit your first exam."}
                </p>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e8eaf2] bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <h2 className="font-bold text-[#20243a]">Exam History</h2>
          <p className="mt-1 text-xs text-slate-500">
            Your submitted examination results
          </p>
        </div>

        {examLoading ? (
          <div className="space-y-3 p-6">
            <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
            <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ) : examError ? (
          <div className="p-6 text-sm text-rose-600">{examError}</div>
        ) : examResults.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Exam</th>
                  <th className="px-6 py-4 font-semibold">Score</th>
                  <th className="px-6 py-4 font-semibold">Percentage</th>
                  <th className="px-6 py-4 font-semibold">Result</th>
                  <th className="px-6 py-4 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {examResults.map((exam) => (
                  <tr key={exam._id} className="text-sm">
                    <td className="px-6 py-4 font-bold text-[#20243a]">
                      {exam.examTitle}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {exam.score} / {exam.totalMarks}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">
                      {exam.percentage}%
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                          exam.passed
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {exam.passed ? "Passed" : "Failed"}
                      </span>
                      {exam.status === "expired" && (
                        <span className="ml-2 text-[10px] text-amber-600">
                          Expired
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {exam.submittedAt
                        ? new Date(exam.submittedAt).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <BookOpen className="mx-auto text-slate-300" size={35} />
            <p className="mt-3 text-sm font-bold text-[#20243a]">
              No exam results yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your exam history will appear here after submitting an exam.
            </p>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e8eaf2] bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <h2 className="font-bold text-[#20243a]">Task History</h2>
          <p className="mt-1 text-xs text-slate-500">
            Review the status of your assigned tasks
          </p>
        </div>

        {tasks.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <ClipboardList size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#20243a]">
                      {task.title || "Untitled task"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Deadline:{" "}
                      {task.deadline
                        ? new Date(task.deadline).toLocaleDateString()
                        : "Not specified"}
                    </p>
                  </div>
                </div>

                <StatusBadge status={task.status} />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center">
            <ClipboardList className="mx-auto text-slate-300" size={35} />
            <p className="mt-3 text-sm font-bold text-[#20243a]">
              No task records found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Your assigned tasks will appear here.
            </p>
          </div>
        )}
      </section>

      <footer className="flex items-center justify-between text-[11px] text-slate-400">
        <p>InternFlow · Performance Center</p>
        <p className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Workspace
        </p>
      </footer>
    </div>
  );
}
