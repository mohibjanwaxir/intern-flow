
import { useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  ChartNoAxesCombined,
  Bell,
  LogOut,
  Menu,
  X,
  GraduationCap,
  ChevronRight,
  Search,
  Sparkles,
  BookOpen,
  FolderKanban,
  TrendingUp,
  Megaphone,
  CalendarCheck,
  LifeBuoy,
  UploadCloud,
  ClipboardCheck,
  CreditCard
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const adminLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/interns", label: "Intern Management", icon: Users },
  { to: "/tasks", label: "Task Management", icon: ClipboardList },
  { to: "/submissions", label: "Submissions", icon: ChartNoAxesCombined },
  { to: "/exams", label: "Exam Management", icon: BookOpen },
  { to: "/exam-results", label: "Exam Results", icon: ClipboardCheck },
  { to: "/projects", label: "Project Management", icon: FolderKanban },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/support", label: "Help Desk", icon: LifeBuoy },
  { to: "/payments", label: "Premium Payments", icon: CreditCard }
];

const internLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/tasks", label: "My Tasks", icon: ClipboardList },
  { to: "/exams", label: "Exams", icon: BookOpen },
  { to: "/projects", label: "My Projects", icon: FolderKanban },
  { to: "/performance", label: "Performance", icon: TrendingUp },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck },
  { to: "/support", label: "Help Desk", icon: LifeBuoy },
  { to: "/submissions", label: "Submit Work", icon: UploadCloud },
  { to: "/payments", label: "Premium Payments", icon: CreditCard }
];

const pageNames = {
  "/dashboard": "Overview",
  "/interns": "Intern Management",
  "/tasks": "Task Management",
  "/submissions": "Submissions",
  "/exams": "Exams",
  "/exam-results": "Exam Results",
  "/projects": "Projects",
  "/performance": "Performance",
  "/announcements": "Announcements",
  "/attendance": "Attendance",
  "/support": "Help Desk",
  "/payments": "Premium Payments"
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const links = user?.role === "admin" ? adminLinks : internLinks;
  const initial = user?.name?.[0]?.toUpperCase() || "U";
  const pageTitle = pageNames[location.pathname] || "Workspace";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f6f7fc] text-[#20243a]">

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-[#10152e]/65 backdrop-blur-sm lg:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/5 bg-[#12182f] text-white shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-[82px] shrink-0 items-center gap-3 border-b border-white/[0.08] px-6">

          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#8b7cff] to-[#5145e5] shadow-lg shadow-indigo-950/50">
            <GraduationCap size={25} />
          </div>

          <div>
            <h1 className="text-[22px] font-extrabold tracking-tight">
              Intern<span className="text-[#a69fff]">Flow</span>
            </h1>
            <p className="mt-0.5 text-[9px] font-bold tracking-[2px] text-slate-500">
              INTERNSHIP PLATFORM
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="ml-auto rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">

          <div className="mb-5 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
              {user?.role === "admin" ? "Administration" : "My Workspace"}
            </p>

            <span className="rounded-md bg-white/[0.06] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-slate-400">
              {user?.role || "Member"}
            </span>
          </div>

          <nav className="space-y-1.5">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/dashboard"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-[#675cf0] to-[#5145d5] text-white shadow-lg shadow-indigo-950/40"
                      : "text-slate-400 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="active-sidebar"
                        className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-white"
                      />
                    )}

                    <Icon
                      size={19}
                      strokeWidth={2}
                      className={
                        isActive
                          ? "text-white"
                          : "text-slate-500 transition-colors group-hover:text-[#aaa2ff]"
                      }
                    />

                    <span className="flex-1">{label}</span>

                    {isActive && (
                      <ChevronRight size={15} className="text-white/80" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#252d50] to-[#191f3a] p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-[#7568ff]/20">
                <Sparkles size={16} className="text-[#aaa2ff]" />
              </div>

              <span className="text-xs font-bold text-white">
                Keep progressing
              </span>
            </div>

            <p className="text-[11px] leading-5 text-slate-400">
              Stay consistent, complete your tasks and build your professional future.
            </p>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#8177ff] to-[#b1aaff]" />
            </div>

            <p className="mt-2 text-[9px] font-semibold text-slate-500">
              YOUR JOURNEY STARTS HERE
            </p>
          </div>
        </div>

        <div className="shrink-0 border-t border-white/[0.08] p-4">
          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.05] p-3 transition hover:bg-white/[0.08]">

            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#9388ff] to-[#5145e5] text-sm font-bold text-white shadow-lg">
              {initial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white">
                {user?.name || "User"}
              </p>

              <p className="mt-0.5 text-[11px] capitalize text-slate-400">
                {user?.role || "Member"}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-xl p-2.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[270px]">

        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e8eaf2] bg-white/90 px-4 backdrop-blur-2xl sm:px-7">

          <div className="flex min-w-0 items-center gap-3">

            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8eaf2] text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#5145e5] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2 text-[10px] font-medium text-slate-400">
                <span>InternFlow</span>
                <ChevronRight size={12} />
                <span className="truncate font-semibold text-[#675cf0]">
                  {pageTitle}
                </span>
              </div>

              <h2 className="truncate text-[17px] font-bold tracking-tight text-[#20243a]">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">

            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3.5 py-2 text-[11px] font-semibold text-emerald-700 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Workspace active
            </div>

            <div className="hidden h-10 items-center gap-2 rounded-xl border border-[#e8eaf2] bg-[#fafaff] px-3 text-slate-400 md:flex">
              <Search size={16} />
              <span className="text-xs">Workspace</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className={`relative grid h-10 w-10 place-items-center rounded-xl border transition ${
                  notificationsOpen
                    ? "border-indigo-200 bg-indigo-50 text-[#5145e5]"
                    : "border-[#e8eaf2] text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#5145e5]"
                }`}
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-12 z-50 w-[min(300px,calc(100vw-2rem))] rounded-2xl border border-[#e8eaf2] bg-white p-5 shadow-2xl shadow-slate-900/10"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#20243a]">
                        Notifications
                      </h3>

                      <span className="rounded-full bg-indigo-50 px-2 py-1 text-[9px] font-bold text-indigo-600">
                        Updates
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-[#f7f7ff] p-4 text-center">
                      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-indigo-500 shadow-sm">
                        <Bell size={18} />
                      </div>

                      <p className="mt-3 text-xs font-semibold text-slate-700">
                        You're all caught up!
                      </p>

                      <p className="mt-1 text-[11px] leading-5 text-slate-500">
                        New updates will appear here.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#eceaff] to-[#d9d5ff] text-sm font-extrabold text-[#5145e5] ring-1 ring-indigo-100">
              {initial}
            </div>
          </div>
        </header>

        <div className="min-h-[calc(100vh-76px)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}
