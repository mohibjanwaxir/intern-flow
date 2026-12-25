
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  Award,
  TrendingUp,
  Search,
  RefreshCw,
  Download,
  CheckCircle2,
  XCircle,
  Loader2,
  Users,
  Sparkles,
  Trophy,
  Target,
  Filter,
  GraduationCap
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";

function StatCard({ title, value, icon: Icon, color, subtitle, index }) {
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
          <p className="text-xs font-semibold text-slate-500">{title}</p>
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

function ResultBadge({ passed }) {
  return passed ? (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
      <CheckCircle2 size={14} />
      Passed
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
      <XCircle size={14} />
      Failed
    </span>
  );
}

export default function ExamResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchResults = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/exams/results");
      setResults(response.data.results || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load exam results."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const filteredResults = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return results.filter(result => {
      const matchesSearch =
        (result.internName || "").toLowerCase().includes(searchText) ||
        (result.internEmail || "").toLowerCase().includes(searchText) ||
        (result.examTitle || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "all" ||
        (filter === "passed" && result.passed) ||
        (filter === "failed" && !result.passed);

      return matchesSearch && matchesFilter;
    });
  }, [results, search, filter]);

  const totalAttempts = results.length;
  const passedCount = results.filter(result => result.passed).length;
  const failedCount = totalAttempts - passedCount;

  const averageScore = totalAttempts
    ? (
        results.reduce(
          (sum, result) => sum + Number(result.percentage || 0),
          0
        ) / totalAttempts
      ).toFixed(1)
    : "0.0";

  const passRate = totalAttempts
    ? ((passedCount / totalAttempts) * 100).toFixed(1)
    : "0.0";

  const exportCSV = () => {
    if (!filteredResults.length) {
      toast.error("No results available to export.");
      return;
    }

    const headers = [
      "Intern Name",
      "Email",
      "Exam",
      "Score",
      "Total Marks",
      "Percentage",
      "Status",
      "Submitted At"
    ];

    const rows = filteredResults.map(result => [
      result.internName,
      result.internEmail,
      result.examTitle,
      result.score,
      result.totalMarks,
      `${result.percentage}%`,
      result.passed ? "Passed" : "Failed",
      result.submittedAt
        ? new Date(result.submittedAt).toLocaleString()
        : ""
    ]);

    const csv = [headers, ...rows]
      .map(row =>
        row
          .map(value => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "internflow-exam-results.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    toast.success("Results exported successfully.");
  };

  const stats = [
    {
      title: "Total Attempts",
      value: totalAttempts,
      icon: ClipboardCheck,
      color: "bg-indigo-50 text-indigo-600",
      subtitle: "Submitted examinations"
    },
    {
      title: "Passed",
      value: passedCount,
      icon: Award,
      color: "bg-emerald-50 text-emerald-600",
      subtitle: "Successful attempts"
    },
    {
      title: "Failed",
      value: failedCount,
      icon: Users,
      color: "bg-rose-50 text-rose-600",
      subtitle: "Attempts below passing marks"
    },
    {
      title: "Average Score",
      value: `${averageScore}%`,
      icon: TrendingUp,
      color: "bg-amber-50 text-amber-600",
      subtitle: "Across all attempts"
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
            Administration
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Exam Results
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Analyze intern performance and review examination outcomes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchResults}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={loading || filteredResults.length === 0}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </motion.div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => (
          <StatCard key={stat.title} {...stat} index={index} />
        ))}
      </div>

      {/* Performance overview */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid gap-5 rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/70 p-5 shadow-sm sm:grid-cols-2 sm:p-7"
      >
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Trophy size={24} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              Overall Pass Rate
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-indigo-700">
              {passRate}%
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-violet-600">
            <Target size={24} />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500">
              Average Performance
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-violet-700">
              {averageScore}%
            </h2>
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="mb-2 flex justify-between text-xs font-semibold text-slate-500">
            <span>Successful attempts</span>
            <span>{passedCount} / {totalAttempts}</span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-white shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Number(passRate)}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
            />
          </div>
        </div>
      </motion.section>

      {/* Results table */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap size={20} className="text-indigo-600" />
              <h2 className="font-bold text-slate-800">
                Examination Records
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {filteredResults.length} of {results.length} examination records
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <div className="relative sm:w-72">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search intern or exam..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm font-medium text-slate-600 outline-none transition focus:border-indigo-500 sm:w-40"
              >
                <option value="all">All Results</option>
                <option value="passed">Passed</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-indigo-600">
            <Loader2 className="animate-spin" size={24} />
            <span className="text-sm font-semibold">
              Loading exam results...
            </span>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-500">
              <ClipboardCheck size={30} />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              {results.length === 0
                ? "No exam results yet"
                : "No matching results"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {results.length === 0
                ? "Submitted examination results will appear here."
                : "Try changing your search term or result filter."}
            </p>

            {(search || filter !== "all") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4 sm:px-6">Intern</th>
                  <th className="px-5 py-4">Examination</th>
                  <th className="px-5 py-4">Score</th>
                  <th className="px-5 py-4">Percentage</th>
                  <th className="px-5 py-4">Result</th>
                  <th className="px-5 py-4 sm:px-6">Submitted</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredResults.map((result, index) => (
                  <motion.tr
                    key={result._id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.025, 0.3) }}
                    className="transition-colors hover:bg-indigo-50/30"
                  >
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600">
                          {(result.internName || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-slate-700">
                            {result.internName || "Unknown Intern"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {result.internEmail || "No email"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-700">
                        {result.examTitle || "Untitled Exam"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-bold text-slate-800">
                        {result.score}/{result.totalMarks}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="min-w-12 text-sm font-bold text-slate-700">
                          {result.percentage}%
                        </span>

                        <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              result.passed ? "bg-emerald-500" : "bg-rose-500"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, Number(result.percentage) || 0)
                              )}%`
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <ResultBadge passed={result.passed} />
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500 sm:px-6">
                      {result.submittedAt
                        ? new Date(result.submittedAt).toLocaleString()
                        : "Not available"}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-[11px] text-slate-400 sm:px-6">
            <span>InternFlow Examination Analytics</span>
            <span>{filteredResults.length} records displayed</span>
          </div>
        )}
      </motion.section>
    </div>
  );
}
