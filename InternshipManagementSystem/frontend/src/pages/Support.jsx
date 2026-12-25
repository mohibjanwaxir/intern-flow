
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Plus,
  Send,
  Search,
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
  Trash2,
  LifeBuoy,
  Sparkles,
  Loader2,
  UserRound,
  ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
  open: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "in-progress": "bg-amber-50 text-amber-700 ring-amber-600/20",
  resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  closed: "bg-slate-100 text-slate-600 ring-slate-500/20"
};

const priorityStyles = {
  low: "text-emerald-600 bg-emerald-50",
  medium: "text-amber-600 bg-amber-50",
  high: "text-rose-600 bg-rose-50"
};

const StatCard = ({ title, value, icon: Icon, color }) => (
  <motion.div
    whileHover={{ y: -4 }}
    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-lg"
  >
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={21} />
      </div>
    </div>
    <h2 className="mt-4 text-3xl font-extrabold text-slate-900">{value}</h2>
  </motion.div>
);

export default function Support() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [reply, setReply] = useState("");

  const [form, setForm] = useState({
    subject: "",
    description: "",
    category: "other",
    priority: "medium"
  });

  const [filters, setFilters] = useState({
    status: "",
    priority: ""
  });

  const loadTickets = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/tickets");
      const list = data.tickets || [];
      setTickets(list);

      if (selectedTicket?._id) {
        const updated = list.find(
          (ticket) => ticket._id === selectedTicket._id
        );
        if (updated) setSelectedTicket(updated);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load tickets."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedTicket?._id]);

  useEffect(() => {
    loadTickets();
  }, []);

  const createTicket = async (e) => {
    e.preventDefault();

    if (!form.subject.trim() || !form.description.trim()) {
      toast.error("Please complete the subject and description.");
      return;
    }

    try {
      setCreating(true);
      await api.post("/tickets", {
        ...form,
        subject: form.subject.trim(),
        description: form.description.trim()
      });

      setForm({
        subject: "",
        description: "",
        category: "other",
        priority: "medium"
      });

      setShowForm(false);
      toast.success("Support ticket created successfully.");
      await loadTickets();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create ticket."
      );
    } finally {
      setCreating(false);
    }
  };

  const openTicket = async (ticket) => {
    setSelectedTicket(ticket);

    try {
      const { data } = await api.get("/tickets");
      const updatedTicket = (data.tickets || []).find(
        (item) => item._id === ticket._id
      );

      if (updatedTicket) setSelectedTicket(updatedTicket);
    } catch {
      // Keep the selected ticket visible if refreshing fails.
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();

    if (!reply.trim() || !selectedTicket) return;

    try {
      setSending(true);

      await api.post(`/tickets/${selectedTicket._id}/replies`, {
        message: reply.trim()
      });

      setReply("");
      toast.success("Reply sent.");
      await loadTickets();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to send reply."
      );
    } finally {
      setSending(false);
    }
  };

  const updateTicket = async (field, value) => {
    if (!selectedTicket) return;

    try {
      setUpdating(true);

      await api.put(`/tickets/${selectedTicket._id}`, {
        [field]: value
      });

      toast.success("Ticket updated.");
      await loadTickets();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update ticket."
      );
    } finally {
      setUpdating(false);
    }
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) {
      return;
    }

    try {
      await api.delete(`/tickets/${id}`);
      setSelectedTicket(null);
      toast.success("Ticket deleted.");
      await loadTickets();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete ticket."
      );
    }
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const query = search.toLowerCase();

      const matchesSearch =
        (ticket.subject || "").toLowerCase().includes(query) ||
        (ticket.description || "").toLowerCase().includes(query) ||
        (ticket.createdBy?.name || "").toLowerCase().includes(query);

      const matchesStatus =
        !filters.status || ticket.status === filters.status;

      const matchesPriority =
        !filters.priority || ticket.priority === filters.priority;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, filters]);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    progress: tickets.filter((t) => t.status === "in-progress").length,
    resolved: tickets.filter((t) => t.status === "resolved").length
  }), [tickets]);

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
            <Sparkles size={15} />
            Support workspace
          </div>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
            Help Desk
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Manage support requests and help your interns."
              : "Get assistance and track your support requests."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadTickets}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          {!isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Cancel" : "New ticket"}
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total tickets"
          value={stats.total}
          icon={Ticket}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Open"
          value={stats.open}
          icon={AlertCircle}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="In progress"
          value={stats.progress}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />
      </div>

      {showForm && !isAdmin && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={createTicket}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-violet-50 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-600 p-3 text-white">
                <LifeBuoy size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">Create a support ticket</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Explain your issue so the administration can help.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:p-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Subject
              </label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="What do you need help with?"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description
              </label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your issue in detail..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="technical">Technical</option>
                  <option value="account">Account</option>
                  <option value="task">Task</option>
                  <option value="exam">Exam</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-50"
              >
                {creating ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
                {creating ? "Submitting..." : "Submit ticket"}
              </button>
            </div>
          </div>
        </motion.form>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets, descriptions or interns..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in-progress">In progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-slate-900">Support requests</h2>
            <span className="text-xs text-slate-400">
              {filteredTickets.length} tickets
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-indigo-600">
              <Loader2 size={22} className="animate-spin" />
              <span className="text-sm font-semibold">Loading tickets...</span>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <MessageSquare className="mx-auto mb-3 text-slate-300" size={36} />
              <h3 className="font-bold text-slate-800">No tickets found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your filters or create a new ticket.
              </p>
            </div>
          ) : (
            filteredTickets.map((ticket) => (
              <motion.button
                key={ticket._id}
                whileHover={{ y: -2 }}
                onClick={() => openTicket(ticket)}
                className={`w-full rounded-2xl border bg-white p-5 text-left shadow-sm transition ${
                  selectedTicket?._id === ticket._id
                    ? "border-indigo-400 ring-2 ring-indigo-100"
                    : "border-slate-200 hover:border-indigo-200 hover:shadow-md"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-slate-900">
                      {ticket.subject}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {ticket.description}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${
                      statusStyles[ticket.status] || statusStyles.open
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <UserRound size={13} />
                      {ticket.createdBy?.name || "Intern"}
                    </span>
                    <span className="capitalize">{ticket.category}</span>
                    <span className={`rounded-full px-2 py-1 font-semibold capitalize ${priorityStyles[ticket.priority] || priorityStyles.medium}`}>
                      {ticket.priority}
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </motion.button>
            ))
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:sticky xl:top-5">
          {!selectedTicket ? (
            <div className="flex min-h-96 flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-500">
                <MessageSquare size={32} />
              </div>
              <h3 className="font-bold text-slate-800">Ticket details</h3>
              <p className="mt-2 max-w-xs text-sm text-slate-500">
                Select a support request to view its details and conversation.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Ticket conversation
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-slate-900">
                      {selectedTicket.subject}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      Created {new Date(selectedTicket.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedTicket(null)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700"
                    aria-label="Close ticket details"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${statusStyles[selectedTicket.status] || statusStyles.open}`}>
                      {selectedTicket.status}
                    </span>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${priorityStyles[selectedTicket.priority] || priorityStyles.medium}`}>
                      {selectedTicket.priority} priority
                    </span>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Issue description
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {selectedTicket.description}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <ShieldCheck size={17} className="text-indigo-600" />
                      <h3 className="text-sm font-bold text-slate-800">
                        Manage ticket
                      </h3>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                          Status
                        </label>
                        <select
                          value={selectedTicket.status}
                          disabled={updating}
                          onChange={(e) => updateTicket("status", e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                          <option value="open">Open</option>
                          <option value="in-progress">In progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                          Priority
                        </label>
                        <select
                          value={selectedTicket.priority}
                          disabled={updating}
                          onChange={(e) => updateTicket("priority", e.target.value)}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">
                      Conversation
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                      {selectedTicket.replies?.length || 0} replies
                    </span>
                  </div>

                  <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                    {(selectedTicket.replies || []).map((item, index) => (
                      <div
                        key={item._id || index}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-indigo-700">
                            {item.sender?.name || "User"}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {item.message}
                        </p>
                      </div>
                    ))}

                    {(!selectedTicket.replies ||
                      selectedTicket.replies.length === 0) && (
                      <div className="rounded-xl bg-slate-50 p-6 text-center">
                        <MessageSquare className="mx-auto mb-2 text-slate-300" size={25} />
                        <p className="text-sm text-slate-500">
                          No replies yet. Start the conversation below.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <form onSubmit={sendReply} className="border-t border-slate-100 pt-4">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Write a reply
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Type your message..."
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={!reply.trim() || sending}
                      className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {sending ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </div>
                </form>

                {isAdmin && (
                  <button
                    onClick={() => deleteTicket(selectedTicket._id)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 transition hover:text-rose-700"
                  >
                    <Trash2 size={16} />
                    Delete ticket
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
