
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  CreditCard,
  RefreshCw,
  Download,
  Search,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  XCircle,
  Sparkles,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition-shadow hover:shadow-xl"
  >
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          {value}
        </h2>
        <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
      </div>
      <div className={`rounded-2xl p-3 ${color}`}>
        <Icon size={23} />
      </div>
    </div>
    <div className="absolute -bottom-8 -right-5 h-24 w-24 rounded-full bg-slate-100/60" />
  </motion.div>
);

const statusStyle = {
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  refunded: "bg-slate-100 text-slate-600 ring-slate-500/20"
};

export default function Payments() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [payments, setPayments] = useState([]);
  const [courseName, setCourseName] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("test");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const endpoint = isAdmin
        ? "/payments/all"
        : "/payments/my-payments";

      const { data } = await api.get(endpoint);
      setPayments(data.payments || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load payments."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const createPayment = async (e) => {
    e.preventDefault();

    if (!courseName.trim() || !amount || Number(amount) <= 0) {
      toast.error("Enter a course name and valid amount.");
      return;
    }

    try {
      setCreating(true);

      await api.post("/payments", {
        courseName: courseName.trim(),
        amount: Number(amount),
        paymentMethod
      });

      toast.success("Payment record created.");
      setCourseName("");
      setAmount("");
      await fetchPayments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Payment creation failed."
      );
    } finally {
      setCreating(false);
    }
  };

  const completeTestPayment = async (id) => {
    try {
      setProcessingId(id);
      await api.put(`/payments/${id}/complete-test`);
      toast.success("Test payment completed.");
      await fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.message || "Payment failed.");
    } finally {
      setProcessingId(null);
    }
  };

  const completedPayments = useMemo(
    () => payments.filter((p) => p.status === "completed"),
    [payments]
  );

  const pendingPayments = useMemo(
    () => payments.filter((p) => p.status === "pending"),
    [payments]
  );

  const totalPaid = completedPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const query = search.toLowerCase();
      const internName = payment.intern?.name || "";
      const internEmail = payment.intern?.email || "";

      const matchesSearch =
        (payment.courseName || "").toLowerCase().includes(query) ||
        internName.toLowerCase().includes(query) ||
        internEmail.toLowerCase().includes(query) ||
        (payment.transactionId || "").toLowerCase().includes(query);

      const matchesFilter =
        filter === "all" || payment.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [payments, search, filter]);

  const exportCSV = () => {
    if (!filteredPayments.length) {
      toast.error("No payment records available to export.");
      return;
    }

    const headers = [
      "Intern",
      "Email",
      "Course",
      "Amount",
      "Currency",
      "Method",
      "Status",
      "Transaction ID",
      "Date"
    ];

    const rows = filteredPayments.map((payment) => [
      payment.intern?.name || "N/A",
      payment.intern?.email || "N/A",
      payment.courseName,
      payment.amount,
      payment.currency,
      payment.paymentMethod,
      payment.status,
      payment.transactionId || "N/A",
      payment.createdAt
        ? new Date(payment.createdAt).toLocaleString()
        : ""
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "internflow-payments.csv";
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Payment report exported.");
  };

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            <Sparkles size={15} />
            Financial workspace
          </div>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            {isAdmin ? "Payment Management" : "Premium Courses"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Monitor transactions, payment activity and revenue."
              : "Manage your premium course payment records."}
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh records
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total payments"
          value={payments.length}
          icon={CreditCard}
          color="bg-indigo-50 text-indigo-600"
          subtitle="All recorded transactions"
        />
        <StatCard
          title="Completed"
          value={completedPayments.length}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
          subtitle="Successfully completed"
        />
        <StatCard
          title="Pending"
          value={pendingPayments.length}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
          subtitle="Awaiting completion"
        />
        <StatCard
          title="Total revenue"
          value={`PKR ${totalPaid.toLocaleString()}`}
          icon={Wallet}
          color="bg-violet-50 text-violet-600"
          subtitle="Completed payments only"
        />
      </div>

      {!isAdmin && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={createPayment}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-200">
                <CreditCard size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Register a premium course
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Create a payment record for your selected course.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Course name
              </label>
              <input
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Full Stack Web Development"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Amount (PKR)
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Payment method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              >
                <option value="test">Test Payment</option>
                <option value="jazzcash">JazzCash (not connected)</option>
                <option value="easypaisa">Easypaisa (not connected)</option>
                <option value="stripe">Stripe (not connected)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <CreditCard size={17} />
                )}
                {creating ? "Creating payment..." : "Create payment record"}
                {!creating && <ArrowUpRight size={16} />}
              </button>
            </div>
          </div>
        </motion.form>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Transaction history
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredPayments.length} of {payments.length} payment records
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={exportCSV}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
            >
              <Download size={16} />
              Export CSV
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:p-6">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course, intern or transaction..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All payments</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-indigo-600">
            <Loader2 size={23} className="animate-spin" />
            <span className="text-sm font-semibold">Loading transactions...</span>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-500">
              <CreditCard size={30} />
            </div>
            <h3 className="font-bold text-slate-800">
              No payment records found
            </h3>
            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {payments.length === 0
                ? "Payment transactions will appear here when records are created."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  {isAdmin && <th className="px-5 py-4">Intern</th>}
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Method</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Transaction</th>
                  <th className="px-5 py-4">Date</th>
                  {!isAdmin && <th className="px-5 py-4">Action</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="transition hover:bg-indigo-50/30"
                  >
                    {isAdmin && (
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {payment.intern?.name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {payment.intern?.email || ""}
                        </p>
                      </td>
                    )}

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {payment.courseName}
                    </td>

                    <td className="px-5 py-4 font-bold text-slate-800">
                      PKR {Number(payment.amount).toLocaleString()}
                    </td>

                    <td className="px-5 py-4 capitalize text-slate-600">
                      {payment.paymentMethod}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${
                          statusStyle[payment.status] || statusStyle.pending
                        }`}
                      >
                        {payment.status === "completed" ? (
                          <CheckCircle2 size={13} />
                        ) : payment.status === "failed" ? (
                          <XCircle size={13} />
                        ) : (
                          <Clock3 size={13} />
                        )}
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-mono text-xs text-slate-500">
                      {payment.transactionId || "—"}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString()
                        : "—"}
                    </td>

                    {!isAdmin && (
                      <td className="px-5 py-4">
                        {payment.status === "pending" &&
                        payment.paymentMethod === "test" ? (
                          <button
                            onClick={() => completeTestPayment(payment._id)}
                            disabled={processingId === payment._id}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {processingId === payment._id
                              ? "Processing..."
                              : "Complete test"}
                          </button>
                        ) : payment.status === "completed" ? (
                          <span className="font-semibold text-emerald-600">
                            Paid
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not available
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-xs leading-5 text-amber-800">
          <strong>Payment mode:</strong> Test payments are simulations and do
          not transfer real money. JazzCash, Easypaisa and Stripe are not
          connected yet.
        </p>
      </div>
    </div>
  );
}
