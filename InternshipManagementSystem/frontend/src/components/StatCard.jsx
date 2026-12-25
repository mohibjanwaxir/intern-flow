
import { motion } from "framer-motion";

export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "violet",
  note
}) {
  const colors = {
    violet: "text-[#635bff] bg-[#635bff]/10",
    blue: "text-blue-600 bg-blue-50",
    green: "text-emerald-600 bg-emerald-50",
    amber: "text-amber-600 bg-amber-50"
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="card p-5"
    >
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl ${colors[color] || colors.violet}`}>
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <p className="text-sm text-slate-500 mt-5">
        {title}
      </p>

      <p className="text-3xl font-bold text-slate-900 mt-1">
        {value ?? "—"}
      </p>

      {note && (
        <p className="text-xs text-slate-500 mt-2">
          {note}
        </p>
      )}
    </motion.div>
  );
}
