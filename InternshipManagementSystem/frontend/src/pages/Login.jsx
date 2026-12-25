
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Zap,
  Globe,
  Star
} from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const benefits = [
  "Manage tasks and assignments",
  "Track learning and performance",
  "Collaborate with your internship team",
  "Build your professional future"
];

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();

    if (busy) return;

    setBusy(true);

    try {
      const user = await login(email.trim(), password);
      toast.success("Welcome to InternFlow!");
      navigate(user.role === "admin" ? "/dashboard" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#080d25]">

      {/* Animated background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(109,40,217,0.35),_transparent_45%),radial-gradient(ellipse_at_bottom_right,_rgba(14,165,233,0.25),_transparent_45%)]" />

        <motion.div
          animate={{ x: [0, 80, -30, 0], y: [0, 50, -20, 0], scale: [1, 1.2, 0.9, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-600/30 blur-[100px]"
        />

        <motion.div
          animate={{ x: [0, -70, 30, 0], y: [0, -40, 50, 0], scale: [1, 0.9, 1.2, 1] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-40 bottom-0 h-[450px] w-[450px] rounded-full bg-cyan-500/20 blur-[110px]"
        />

        <motion.div
          animate={{ y: [0, -30, 0], rotate: [0, 90, 180] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute left-1/2 top-1/4 h-48 w-48 rounded-full bg-pink-500/10 blur-[80px]"
        />

        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:55px_55px]" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-2">

        {/* LEFT BRANDING PANEL */}
        <section className="relative hidden flex-col justify-between px-12 py-12 text-white xl:flex 2xl:px-20">

          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="flex items-center gap-4"
          >
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-violet-500 blur-lg opacity-60" />
              <div className="relative grid h-14 w-14 place-items-center rounded-2xl border border-white/20 bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-500 shadow-2xl">
                <GraduationCap size={30} />
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-black tracking-tight">
                Intern<span className="text-cyan-400">Flow</span>
              </h1>
              <p className="mt-1 text-[10px] font-bold tracking-[4px] text-slate-400">
                YOUR CAREER. YOUR FUTURE.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative max-w-xl"
          >
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-400/10 px-4 py-2.5 text-xs font-bold tracking-wider text-violet-200 backdrop-blur-xl">
              <Sparkles size={16} className="text-yellow-300" />
              THE FUTURE OF INTERNSHIP MANAGEMENT
            </div>

            <h2 className="text-5xl font-black leading-[1.2] tracking-tight 2xl:text-7xl">
              Your journey.
              <br />
              Your potential.
              <br />
              <span className="bg-gradient-to-r from-violet-300 via-cyan-300 to-pink-300 bg-clip-text text-transparent">
                Unlimited growth.
              </span>
            </h2>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-300">
              Everything you need to manage internships, develop skills,
              complete projects and transform your potential into real
              professional achievements.
            </p>

            <div className="mt-9 space-y-4">
              {benefits.map((item, index) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.12 }}
                  className="flex items-center gap-3 text-sm text-slate-200"
                >
                  <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-violet-500/30 to-cyan-500/30 text-cyan-300">
                    <CheckCircle2 size={16} />
                  </div>
                  {item}
                </motion.div>
              ))}
            </div>

            {/* Floating feature card */}
            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="mt-12 max-w-sm rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    YOUR NEXT CHAPTER
                  </p>
                  <h3 className="mt-2 text-lg font-extrabold">
                    Start something amazing.
                  </h3>
                </div>

                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500">
                  <Zap size={23} />
                </div>
              </div>

              <div className="mt-5 flex gap-1.5">
                <div className="h-1.5 flex-1 rounded-full bg-violet-500" />
                <div className="h-1.5 flex-1 rounded-full bg-blue-500" />
                <div className="h-1.5 flex-1 rounded-full bg-cyan-400" />
                <div className="h-1.5 flex-1 rounded-full bg-white/20" />
              </div>
            </motion.div>
          </motion.div>

          <div className="flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
            <span>© 2026 InternFlow. All rights reserved.</span>
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-400" />
              Secure workspace
            </span>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">

          <motion.div
            initial={{ opacity: 0, y: 35, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-full max-w-[470px]"
          >

            {/* Mobile branding */}
            <div className="mb-10 flex items-center justify-center gap-3 xl:hidden">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-lg shadow-violet-500/30">
                <GraduationCap size={27} />
              </div>

              <h1 className="text-3xl font-black text-white">
                Intern<span className="text-cyan-400">Flow</span>
              </h1>
            </div>

            {/* Glass card */}
            <div className="relative rounded-[30px] border border-white/15 bg-white/[0.09] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:p-10">

              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/20 blur-3xl" />
              <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-cyan-500/20 blur-3xl" />

              <div className="relative">

                <div className="mb-8 flex items-center justify-between">
                  <div>
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-bold tracking-widest text-cyan-300">
                      <Sparkles size={13} />
                      WELCOME BACK
                    </div>

                    <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                      Sign in
                    </h2>

                    <p className="mt-2 text-sm text-slate-300">
                      Access your personal workspace.
                    </p>
                  </div>

                  <motion.div
                    animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
                    transition={{ duration: 5, repeat: Infinity }}
                    className="hidden h-16 w-16 place-items-center rounded-2xl border border-white/15 bg-gradient-to-br from-violet-500/30 to-cyan-500/20 text-cyan-300 sm:grid"
                  >
                    <LockKeyhole size={28} />
                  </motion.div>
                </div>

                <form onSubmit={submit} className="space-y-6">

                  {/* Email */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-200">
                      Email address
                    </label>

                    <div className="group relative">
                      <Mail
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-cyan-300"
                      />

                      <input
                        required
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] py-4 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/70 focus:bg-white/[0.11] focus:ring-4 focus:ring-cyan-400/10"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-200">
                      Password
                    </label>

                    <div className="group relative">
                      <LockKeyhole
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-cyan-300"
                      />

                      <input
                        required
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.07] py-4 pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/70 focus:bg-white/[0.11] focus:ring-4 focus:ring-cyan-400/10"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-cyan-300"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  {/* Submit */}
                  <motion.button
                    whileHover={{ scale: busy ? 1 : 1.02 }}
                    whileTap={{ scale: busy ? 1 : 0.97 }}
                    type="submit"
                    disabled={busy}
                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-500 py-4 text-sm font-extrabold text-white shadow-lg shadow-violet-600/25 transition hover:shadow-[0_10px_35px_rgba(99,102,241,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                    <span className="relative">
                      {busy ? "Signing in..." : "Sign in to your account"}
                    </span>

                    {!busy && (
                      <ArrowRight size={19} className="relative transition-transform group-hover:translate-x-1" />
                    )}
                  </motion.button>
                </form>

                {/* Security information */}
                <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                      <ShieldCheck size={19} />
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-200">
                        Your account is protected
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">
                        Access is provided by your internship administrator.
                        Contact your administrator for login assistance.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
                  <Globe size={14} className="text-cyan-400" />
                  InternFlow Internship Management
                </div>

                <div className="mt-4 flex items-center justify-center gap-1 text-[10px] text-slate-500">
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <Star size={11} className="fill-yellow-400 text-yellow-400" />
                  <span className="ml-2">Your journey starts here</span>
                </div>

              </div>
            </div>

            <p className="mt-7 text-center text-xs text-slate-400">
              © 2026 InternFlow · Built for growth and opportunity.
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
