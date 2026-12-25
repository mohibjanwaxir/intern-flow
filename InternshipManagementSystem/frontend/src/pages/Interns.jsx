
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Users, Trash2, Edit3, Mail, GraduationCap,
  BriefcaseBusiness, CalendarDays, X, UserRound, Phone,
  Building2, UserCheck, Sparkles, Loader2, RefreshCw,
  ShieldCheck, ArrowUpRight, Filter, UserPlus, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import api from "../services/api";
import Modal from "../components/Modal";

const avatarColors = [
  "from-indigo-500 to-violet-600",
  "from-sky-500 to-cyan-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-violet-500 to-purple-600"
];

const blankForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  university: "",
  department: "",
  skills: "",
  startDate: "",
  endDate: ""
};

const fields = [
  { name: "name", label: "Full name", icon: UserRound },
  { name: "email", label: "Email address", icon: Mail },
  { name: "password", label: "Temporary password" },
  { name: "phone", label: "Phone number", icon: Phone },
  { name: "university", label: "University", icon: GraduationCap },
  { name: "department", label: "Department", icon: Building2 },
  { name: "skills", label: "Skills (comma separated)", icon: BriefcaseBusiness },
  { name: "startDate", label: "Start date", icon: CalendarDays },
  { name: "endDate", label: "End date", icon: CalendarDays }
];

const StatCard = ({ title, value, icon: Icon, gradient, subtitle, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -6, scale: 1.015 }}
    className="group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-xl"
  >
    <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${gradient} opacity-[0.09] blur-2xl transition-all group-hover:scale-150`} />
    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <motion.h2
          key={value}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-4xl font-black tracking-tight text-slate-900"
        >
          {value}
        </motion.h2>
        <p className="mt-2 text-xs font-medium text-slate-400">{subtitle}</p>
      </div>
      <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-3.5 text-white shadow-lg`}>
        <Icon size={23} />
      </div>
    </div>
    <div className={`mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: "72%" }}
        transition={{ duration: 1, delay: delay + 0.2 }}
        className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
      />
    </div>
  </motion.div>
);

export default function Interns() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(blankForm);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/users", { params: { search } });
      setItems(data.users || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not load interns.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const change = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const add = () => {
    setEditing(null);
    setForm({ ...blankForm });
    setOpen(true);
  };

  const edit = (intern) => {
    setEditing(intern);
    setForm({
      ...blankForm,
      ...intern,
      skills: (intern.skills || []).join(", "),
      password: "",
      startDate: intern.startDate ? intern.startDate.slice(0, 10) : "",
      endDate: intern.endDate ? intern.endDate.slice(0, 10) : ""
    });
    setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();

    try {
      setBusy(true);
      const payload = {
        ...form,
        skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
      };

      if (editing) {
        delete payload.email;
        delete payload.password;
        await api.put(`/users/${editing._id}`, payload);
      } else {
        await api.post("/users", payload);
      }

      toast.success(editing ? "Intern profile updated." : "Intern created successfully.");
      setOpen(false);
      setEditing(null);
      setForm({ ...blankForm });
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save intern.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this intern and their assigned tasks?")) return;

    try {
      await api.delete(`/users/${id}`);
      toast.success("Intern deleted successfully.");
      await load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed.");
    }
  };

  const activeCount = items.filter((intern) => intern.status === "active").length;
  const inactiveCount = items.length - activeCount;

  const displayedItems = useMemo(() => {
    if (statusFilter === "all") return items;
    return items.filter((intern) =>
      statusFilter === "active"
        ? intern.status === "active"
        : intern.status !== "active"
    );
  }, [items, statusFilter]);

  return (
    <div className="min-h-screen space-y-8 bg-slate-50/60 p-4 sm:p-6 lg:p-8">

      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-800 p-7 text-white shadow-2xl shadow-indigo-200 sm:p-9"
      >
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.5)_1px,transparent_1px)] [background-size:35px_35px]" />

        <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wider text-indigo-100 backdrop-blur">
              <Sparkles size={14} />
              PEOPLE MANAGEMENT
            </div>
            <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
              Intern Management
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Build your team, manage intern profiles, track skills and organize internship information in one place.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-indigo-100">
              <span className="flex items-center gap-2"><ShieldCheck size={15} /> Secure workspace</span>
              <span className="flex items-center gap-2"><Activity size={15} /> Live directory</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={add}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-indigo-800 shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
            >
              <UserPlus size={18} />
              Add new intern
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total interns" value={items.length} icon={Users} gradient="from-indigo-500 to-violet-600" subtitle="Matching current search" delay={0.05} />
        <StatCard title="Active interns" value={activeCount} icon={UserCheck} gradient="from-emerald-500 to-teal-600" subtitle="Currently active" delay={0.12} />
        <StatCard title="Other statuses" value={inactiveCount} icon={ShieldCheck} gradient="from-amber-500 to-orange-600" subtitle="Not marked as active" delay={0.19} />
      </div>

      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interns by name, email or department..."
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-11 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500">
                <X size={17} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none focus:border-indigo-400"
            >
              <option value="all">All interns</option>
              <option value="active">Active</option>
              <option value="other">Other statuses</option>
            </select>
          </div>

          <span className="rounded-xl bg-indigo-50 px-4 py-3 text-center text-xs font-extrabold text-indigo-700">
            {displayedItems.length} RECORDS
          </span>
        </div>
      </motion.section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900">Intern directory</h2>
            <p className="mt-1 text-sm text-slate-500">Your registered internship participants</p>
          </div>
          <span className="text-xs font-semibold text-slate-400">Showing {displayedItems.length} interns</span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-indigo-600">
            <Loader2 size={25} className="animate-spin" />
            <span className="text-sm font-bold">Loading intern directory...</span>
          </div>
        ) : displayedItems.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {displayedItems.map((intern, index) => (
                <motion.article
                  layout
                  key={intern._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.035 }}
                  whileHover={{ y: -6 }}
                  className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
                >
                  <div className="h-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400" />
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <div className={`grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${avatarColors[index % avatarColors.length]} text-2xl font-black text-white shadow-lg`}>
                        {intern.name?.[0]?.toUpperCase() || "I"}
                      </div>
                      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold capitalize ${intern.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        <span className={`h-2 w-2 rounded-full ${intern.status === "active" ? "bg-emerald-500" : "bg-slate-400"}`} />
                        {intern.status || "Unknown"}
                      </span>
                    </div>

                    <h3 className="mt-5 truncate text-xl font-black text-slate-900">{intern.name}</h3>
                    <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
                      <Mail size={15} className="shrink-0 text-indigo-500" />
                      <span className="truncate">{intern.email}</span>
                    </div>

                    <div className="mt-5 space-y-3 rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <GraduationCap size={18} className="mt-0.5 shrink-0 text-indigo-500" />
                        <span>{intern.university || "University not specified"}</span>
                      </div>
                      <div className="flex items-start gap-3 text-sm text-slate-600">
                        <BriefcaseBusiness size={17} className="mt-0.5 shrink-0 text-sky-500" />
                        <span>{intern.department || "Department not specified"}</span>
                      </div>
                      {intern.phone && (
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                          <Phone size={16} className="shrink-0 text-emerald-500" />
                          <span>{intern.phone}</span>
                        </div>
                      )}
                      {(intern.startDate || intern.endDate) && (
                        <div className="flex items-center gap-3 text-sm text-slate-600">
                          <CalendarDays size={16} className="shrink-0 text-violet-500" />
                          <span>
                            {intern.startDate ? new Date(intern.startDate).toLocaleDateString() : "Start date not set"}
                            {" – "}
                            {intern.endDate ? new Date(intern.endDate).toLocaleDateString() : "Ongoing"}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="mt-5">
                      <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-slate-400">SKILLS & EXPERTISE</p>
                      <div className="flex flex-wrap gap-2">
                        {intern.skills?.length > 0 ? (
                          intern.skills.slice(0, 4).map((skill) => (
                            <span key={skill} className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">No skills added</span>
                        )}
                        {intern.skills?.length > 4 && (
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">
                            +{intern.skills.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 flex gap-2 border-t border-slate-100 pt-5">
                      <button
                        onClick={() => edit(intern)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-3 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-lg"
                      >
                        <Edit3 size={16} /> Edit profile
                      </button>
                      <button
                        onClick={() => remove(intern._id)}
                        className="grid h-11 w-12 place-items-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition hover:border-rose-300 hover:bg-rose-100"
                        title="Delete intern"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Users size={29} />
            </div>
            <h3 className="mt-5 text-lg font-black text-slate-900">No interns found</h3>
            <p className="mt-2 text-sm text-slate-500">
              {search || statusFilter !== "all" ? "Try changing your search or filter." : "Start building your team by adding your first intern."}
            </p>
            {!search && statusFilter === "all" && (
              <button onClick={add} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
                <Plus size={17} /> Add your first intern
              </button>
            )}
          </div>
        )}
      </section>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit intern profile" : "Add new intern"}
      >
        <form onSubmit={save} className="space-y-5">
          <div className="rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 p-4">
            <p className="text-sm font-extrabold text-indigo-950">
              {editing ? "Update intern information" : "Create an intern account"}
            </p>
            <p className="mt-1 text-xs text-indigo-700">
              Complete the information below to manage this intern's profile.
            </p>
          </div>

          <div className="grid max-h-[55vh] gap-4 overflow-y-auto px-1 pb-2 sm:grid-cols-2">
            {fields.map(({ name, label, icon: Icon }) => (
              <div key={name} className={name === "skills" ? "sm:col-span-2" : ""}>
                <label className="mb-2 block text-xs font-extrabold text-slate-600">
                  {label}
                  {(["name", "email"].includes(name) || (name === "password" && !editing)) && (
                    <span className="ml-1 text-rose-500">*</span>
                  )}
                </label>
                <div className="relative">
                  {Icon && <Icon size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />}
                  <input
                    className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 ${Icon ? "pl-10" : ""}`}
                    name={name}
                    type={name.includes("Date") ? "date" : name === "password" ? "password" : name === "email" ? "email" : "text"}
                    placeholder={name === "skills" ? "React, JavaScript, Node.js" : `Enter ${label.toLowerCase()}`}
                    value={form[name] || ""}
                    onChange={change}
                    required={["name", "email"].includes(name) || (name === "password" && !editing)}
                    disabled={editing && ["email", "password"].includes(name)}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : editing ? <Edit3 size={16} /> : <Plus size={16} />}
              {busy ? "Saving..." : editing ? "Update intern" : "Create intern"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
