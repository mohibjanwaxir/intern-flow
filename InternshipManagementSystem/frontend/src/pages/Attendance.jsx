
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarCheck,
  Users,
  CheckCircle2,
  XCircle,
  Clock3,
  Search,
  Save,
  RefreshCw,
  ClipboardList,
  TrendingUp,
  Sparkles,
  UserCheck,
  CalendarDays,
  Filter
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const todayDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const statusConfig = {
  present: {
    label: "Present",
    icon: CheckCircle2,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-100",
    dot: "bg-emerald-500"
  },
  absent: {
    label: "Absent",
    icon: XCircle,
    badge: "bg-rose-50 text-rose-700 border-rose-100",
    dot: "bg-rose-500"
  },
  late: {
    label: "Late",
    icon: Clock3,
    badge: "bg-amber-50 text-amber-700 border-amber-100",
    dot: "bg-amber-500"
  }
};

function StatCard({ label, value, icon: Icon, color, subtitle, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-lg hover:shadow-indigo-100/40"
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
  const config = statusConfig[status] || statusConfig.absent;
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${config.badge}`}>
      <Icon size={13} />
      {config.label}
    </span>
  );
}

export default function Attendance() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [records, setRecords] = useState([]);
  const [interns, setInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState(todayDate());
  const [selectedIntern, setSelectedIntern] = useState("");
  const [status, setStatus] = useState("present");
  const [remarks, setRemarks] = useState("");

  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    percentage: 0
  });

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const requests = [
        api.get("/attendance"),
        api.get("/attendance/stats")
      ];

      if (isAdmin) requests.push(api.get("/users"));

      const responses = await Promise.all(requests);

      setRecords(responses[0].data.records || []);
      setStats(responses[1].data);

      if (isAdmin) {
        const users = responses[2].data.users || [];
        setInterns(users.filter(item => item.role === "intern"));
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load attendance."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const markAttendance = async (e) => {
    e.preventDefault();

    if (!selectedIntern) {
      toast.error("Please select an intern.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/attendance", {
        intern: selectedIntern,
        date,
        status,
        remarks
      });

      toast.success("Attendance saved successfully.");
      setRemarks("");
      await loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not save attendance."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter(record => {
      const name = record.intern?.name || "";
      const email = record.intern?.email || "";
      const recordStatus = record.status || "";

      return `${name} ${email} ${recordStatus}`
        .toLowerCase()
        .includes(query);
    });
  }, [records, search]);

  const statCards = [
    {
      label: "Total Records",
      value: stats.total,
      icon: CalendarCheck,
      color: "bg-indigo-50 text-indigo-600",
      subtitle: "Recorded attendance entries"
    },
    {
      label: "Present",
      value: stats.present,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      subtitle: "Successful attendance"
    },
    {
      label: "Absent",
      value: stats.absent,
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
      subtitle: "Missed attendance"
    },
    {
      label: "Late",
      value: stats.late,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      subtitle: "Late arrivals"
    }
  ];

  const percentage = Math.min(
    Math.max(Number(stats.percentage) || 0, 0),
    100
  );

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
            {isAdmin ? "Administration" : "My Workspace"}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Attendance Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Monitor intern attendance and manage daily records."
              : "Track your attendance and monitor your participation."}
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-600 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </motion.div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item, index) => (
          <StatCard
            key={item.label}
            {...item}
            index={index}
          />
        ))}
      </div>

      {/* Attendance overview */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/70 p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
              <TrendingUp size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Attendance Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Overall attendance rate
              </p>
            </div>
          </div>

          <div className="text-right">
            <h3 className="text-3xl font-extrabold text-indigo-600">
              {percentage.toFixed(1)}%
            </h3>
            <p className="text-[11px] font-medium text-slate-500">
              Attendance rate
            </p>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-white shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-500"
          />
        </div>

        <div className="mt-3 flex justify-between text-[11px] text-slate-500">
          <span>0%</span>
          <span>100%</span>
        </div>
      </motion.section>

      {/* Mark attendance */}
      {isAdmin && (
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 to-white px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
                <UserCheck size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  Mark Attendance
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create or update an intern's daily attendance record.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={markAttendance} className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Select Intern
              </label>

              <select
                required
                value={selectedIntern}
                onChange={e => setSelectedIntern(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="">Choose an intern</option>
                {interns.map(intern => (
                  <option key={intern._id} value={intern._id}>
                    {intern.name} ({intern.email})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Attendance Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Attendance Status
              </label>

              <select
                value={status}
                onChange={e => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-600">
                Remarks
              </label>

              <input
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                placeholder="Optional remarks..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <p className="text-xs text-slate-400">
                Saving an existing intern/date combination updates its record.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}
                {saving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </form>
        </motion.section>
      )}

      {/* Attendance history */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList size={19} className="text-indigo-600" />
              <h2 className="font-bold text-slate-800">
                Attendance History
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {filteredRecords.length} of {records.length} records
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isAdmin ? "Search intern or status..." : "Search records..."}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4].map(item => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-400">
              {search ? <Filter size={28} /> : <CalendarCheck size={30} />}
            </div>

            <h3 className="font-bold text-slate-800">
              {search ? "No matching records" : "No attendance records yet"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
              {search
                ? "Try changing your search to find attendance records."
                : "Attendance history will appear here once records are marked."}
            </p>

            {search && (
              <button
                onClick={() => setSearch("")}
                className="mt-4 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  {isAdmin && (
                    <th className="px-5 py-4 sm:px-6">Intern</th>
                  )}
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Remarks</th>
                  {isAdmin && (
                    <th className="px-5 py-4 sm:px-6">Marked By</th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record, index) => (
                  <motion.tr
                    key={record._id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.025, 0.3) }}
                    className="transition-colors hover:bg-indigo-50/30"
                  >
                    {isAdmin && (
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600">
                            {(record.intern?.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="font-bold text-slate-700">
                              {record.intern?.name || "Unknown"}
                            </p>
                            <p className="text-xs text-slate-400">
                              {record.intern?.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>
                    )}

                    <td className="px-5 py-4 text-slate-600">
                      {new Date(record.date).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric"
                      })}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={record.status} />
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-slate-500">
                      <span className="block truncate">
                        {record.remarks || "—"}
                      </span>
                    </td>

                    {isAdmin && (
                      <td className="px-5 py-4 text-slate-500 sm:px-6">
                        {record.markedBy?.name || "Admin"}
                      </td>
                    )}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && records.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-5 py-3 text-[11px] text-slate-400 sm:px-6">
            <span>InternFlow Attendance</span>
            <span>{filteredRecords.length} records displayed</span>
          </div>
        )}
      </motion.section>

      <footer className="flex flex-wrap items-center justify-between gap-3 pb-2 text-[11px] text-slate-400">
        <span>InternFlow · Internship Management Workspace</span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Attendance module
        </span>
      </footer>
    </div>
  );
}
