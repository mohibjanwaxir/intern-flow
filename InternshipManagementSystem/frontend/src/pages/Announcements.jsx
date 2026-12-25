
import { useEffect, useState } from "react";
import {
  Megaphone, Plus, Search, Edit, Trash2, X,
  AlertTriangle, Bell
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("internflow_user") || "{}");
  const isAdmin = user.role === "admin";

  const [form, setForm] = useState({
    title: "",
    message: "",
    priority: "normal",
    audience: "all"
  });

  const loadAnnouncements = async () => {
    try {
      const { data } = await api.get("/announcements");
      setAnnouncements(data.announcements || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load announcements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const openForm = (item = null) => {
    if (item) {
      setEditingId(item._id);
      setForm({
        title: item.title,
        message: item.message,
        priority: item.priority,
        audience: item.audience
      });
    } else {
      setEditingId(null);
      setForm({
        title: "",
        message: "",
        priority: "normal",
        audience: "all"
      });
    }
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/announcements/${editingId}`, form);
        toast.success("Announcement updated.");
      } else {
        await api.post("/announcements", form);
        toast.success("Announcement published.");
      }

      setShowForm(false);
      loadAnnouncements();
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }

    try {
      await api.delete(`/announcements/${id}`);
      toast.success("Announcement deleted.");
      loadAnnouncements();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete announcement.");
    }
  };

  const filtered = announcements.filter(item =>
    `${item.title} ${item.message}`.toLowerCase().includes(search.toLowerCase())
  );

  const priorityStyle = {
    normal: "bg-blue-100 text-blue-700",
    important: "bg-amber-100 text-amber-700",
    urgent: "bg-red-100 text-red-700"
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated with the latest internship news.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => openForm()}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} /> New Announcement
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search announcements..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
        />
      </div>

      {loading ? (
        <p className="py-10 text-center text-slate-500">Loading announcements...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Bell className="mx-auto mb-3 text-slate-400" size={35} />
          <h3 className="font-semibold text-slate-700">No announcements found</h3>
          <p className="mt-1 text-sm text-slate-500">
            New announcements will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(item => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    {item.priority === "urgent"
                      ? <AlertTriangle size={22} />
                      : <Megaphone size={22} />}
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-800">{item.title}</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      By {item.createdBy?.name || "Admin"} ·{" "}
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${priorityStyle[item.priority] || priorityStyle.normal}`}>
                  {item.priority}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {item.message}
              </p>

              {isAdmin && (
                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    onClick={() => openForm(item)}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-indigo-600 hover:bg-indigo-50"
                  >
                    <Edit size={15} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingId ? "Edit Announcement" : "Create Announcement"}
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Title</label>
                <input
                  required
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                  placeholder="Announcement title"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
                  placeholder="Write your announcement..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Priority</label>
                  <select
                    value={form.priority}
                    onChange={e => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3"
                  >
                    <option value="normal">Normal</option>
                    <option value="important">Important</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Audience</label>
                  <select
                    value={form.audience}
                    onChange={e => setForm({ ...form, audience: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3"
                  >
                    <option value="all">Everyone</option>
                    <option value="interns">Interns</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                {editingId ? "Save Changes" : "Publish Announcement"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
