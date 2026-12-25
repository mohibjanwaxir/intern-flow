
import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  BookOpen,
  CalendarDays,
  UserRound,
  Trash2,
  Search,
  Clock3,
  CheckCircle2,
  AlertCircle,
  X,
  Target,
  Sparkles,
  Pencil,
  Eye,
  FileQuestion,
  Award,
  Timer,
  ClipboardCheck,
  Play,
  Send,
  RotateCcw
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Modal from "../components/Modal";
import toast from "react-hot-toast";

const statusStyle = {
  scheduled: "bg-blue-50 text-blue-700",
  active: "bg-emerald-50 text-emerald-700",
  completed: "bg-slate-100 text-slate-600"
};

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  duration: 30,
  totalMarks: 10,
  passingMarks: 5,
  deadline: "",
  questions: [
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      marks: 1
    }
  ]
};

export default function Exams() {
  const { user } = useAuth();
  const admin = user?.role === "admin";

  const [exams, setExams] = useState([]);
  const [interns, setInterns] = useState([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(initialForm);

  const load = async () => {
    try {
      const response = await api.get("/exams");
      setExams(response.data.exams || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not load exams"
      );
    }
  };

  useEffect(() => {
    load();

    if (admin) {
      api.get("/users")
        .then((response) => setInterns(response.data.users || []))
        .catch(() => toast.error("Could not load interns"));
    }
  }, []);

  const resetForm = () => {
    setForm({
      ...initialForm,
      questions: initialForm.questions.map((q) => ({
        ...q,
        options: [...q.options]
      }))
    });
    setEditing(null);
  };

  const createOrUpdate = async (e) => {
    e.preventDefault();

    if (!form.questions.length) {
      toast.error("Add at least one question");
      return;
    }

    const validQuestions = form.questions.every((q) =>
      q.question.trim() &&
      q.options.length >= 2 &&
      q.options.every((option) => option.trim()) &&
      q.options.includes(q.correctAnswer) &&
      Number(q.marks) > 0
    );

    if (!validQuestions) {
      toast.error(
        "Complete every question, option, correct answer and mark value."
      );
      return;
    }

    const totalMarks = Number(form.totalMarks);
    const passingMarks = Number(form.passingMarks);
    const duration = Number(form.duration);

    const questionMarks = form.questions.reduce(
      (sum, q) => sum + Number(q.marks),
      0
    );

    if (questionMarks !== totalMarks) {
      toast.error("Question marks must equal total exam marks.");
      return;
    }

    if (passingMarks > totalMarks || passingMarks < 0) {
      toast.error("Invalid passing marks.");
      return;
    }

    if (duration < 1) {
      toast.error("Duration must be at least one minute.");
      return;
    }

    setBusy(true);

    try {
      const payload = {
        ...form,
        duration,
        totalMarks,
        passingMarks,
        questions: form.questions.map((q) => ({
          ...q,
          marks: Number(q.marks)
        }))
      };

      if (editing) {
        await api.put(`/exams/${editing._id}`, payload);
        toast.success("Exam updated successfully");
      } else {
        await api.post("/exams", payload);
        toast.success("Exam created successfully");
      }

      setOpen(false);
      resetForm();
      load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not save exam"
      );
    } finally {
      setBusy(false);
    }
  };

  const editExam = (exam) => {
    setEditing(exam);

    setForm({
      title: exam.title || "",
      description: exam.description || "",
      assignedTo: exam.assignedTo?._id || exam.assignedTo || "",
      duration: exam.duration || 30,
      totalMarks: exam.totalMarks || 10,
      passingMarks: exam.passingMarks ?? 5,
      deadline: exam.deadline
        ? new Date(exam.deadline).toISOString().slice(0, 10)
        : "",
      questions: exam.questions?.length
        ? exam.questions.map((q) => ({
            question: q.question || "",
            options: [...(q.options || ["", "", "", ""])],
            correctAnswer: q.correctAnswer || "",
            marks: q.marks || 1
          }))
        : initialForm.questions
    });

    setOpen(true);
  };

  const removeExam = async (id) => {
    if (!window.confirm("Are you sure you want to delete this exam?")) {
      return;
    }

    try {
      await api.delete(`/exams/${id}`);
      toast.success("Exam deleted");
      load();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not delete exam"
      );
    }
  };

  const addQuestion = () => {
    setForm({
      ...form,
      questions: [
        ...form.questions,
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          marks: 1
        }
      ]
    });
  };

  const removeQuestion = (index) => {
    if (form.questions.length === 1) {
      toast.error("An exam must have at least one question");
      return;
    }

    setForm({
      ...form,
      questions: form.questions.filter((_, i) => i !== index)
    });
  };

  const updateQuestion = (index, key, value) => {
    const questions = [...form.questions];

    questions[index] = {
      ...questions[index],
      [key]: value
    };

    setForm({ ...form, questions });
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    const questions = [...form.questions];
    const oldOption = questions[questionIndex].options[optionIndex];

    questions[questionIndex].options[optionIndex] = value;

    if (questions[questionIndex].correctAnswer === oldOption) {
      questions[questionIndex].correctAnswer = "";
    }

    setForm({ ...form, questions });
  };

  const filteredExams = exams.filter((exam) => {
    const matchesSearch =
      exam.title?.toLowerCase().includes(search.toLowerCase()) ||
      exam.description?.toLowerCase().includes(search.toLowerCase()) ||
      exam.assignedTo?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || exam.status === filter;

    return matchesSearch && matchesFilter;
  });

  const count = (status) =>
    exams.filter((exam) => exam.status === status).length;

  const stats = [
    {
      label: "Total exams",
      value: exams.length,
      description: "All examinations",
      icon: BookOpen,
      color: "bg-indigo-100 text-indigo-600",
      border: "border-indigo-100"
    },
    {
      label: "Scheduled",
      value: count("scheduled"),
      description: "Upcoming exams",
      icon: CalendarDays,
      color: "bg-blue-100 text-blue-600",
      border: "border-blue-100"
    },
    {
      label: "Active",
      value: count("active"),
      description: "Currently available",
      icon: Clock3,
      color: "bg-emerald-100 text-emerald-600",
      border: "border-emerald-100"
    },
    {
      label: "Completed",
      value: count("completed"),
      description: "Finished exams",
      icon: CheckCircle2,
      color: "bg-amber-100 text-amber-600",
      border: "border-amber-100"
    }
  ];

  const filters = [
    { label: "All exams", value: "all" },
    { label: "Scheduled", value: "scheduled" },
    { label: "Active", value: "active" },
    { label: "Completed", value: "completed" }
  ];

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-indigo-600">
            <BookOpen size={15} />
            EXAM MANAGEMENT
          </div>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#20243a]">
            {admin ? "Exam management" : "My exams"}
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {admin
              ? "Create examinations, assign interns and manage assessments."
              : "View your assigned examinations and their details."}
          </p>
        </div>

        {admin && (
          <button
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            onClick={() => {
              resetForm();
              setOpen(true);
            }}
          >
            <Plus size={18} />
            Create new exam
          </button>
        )}
      </div>

      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#4338ca] via-[#5145e5] to-[#6366f1] p-6 text-white shadow-lg shadow-indigo-200">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-100">
              <Sparkles size={15} />
              {admin ? "Assessment center" : "Your learning journey"}
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              {admin
                ? "Measure progress and evaluate skills."
                : "Prepare, learn and demonstrate your skills."}
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100">
              {admin
                ? "Organize assessments and help your interns measure their knowledge."
                : "Keep track of your assigned assessments and prepare for upcoming exams."}
            </p>
          </div>

          <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 sm:flex">
            <Target size={34} />
          </div>
        </div>

        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-white/10" />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`rounded-2xl border ${stat.border} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <div className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50">
          <Search size={19} className="shrink-0 text-slate-400" />

          <input
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            placeholder="Search exams or interns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-slate-400 hover:text-rose-500"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <span className="rounded-lg bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700">
          {filteredExams.length} exams found
        </span>
      </div>

      {/* Filters */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <ClipboardCheck size={17} className="text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-800">
            Filter examinations
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                filter === item.value
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              }`}
            >
              {item.label}
              {item.value === "all" && (
                <span className="ml-2 opacity-75">{exams.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Exam directory */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {admin ? "All examinations" : "Your examinations"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {admin
              ? "Manage examinations assigned to your interns."
              : "Your assigned examinations and assessment details."}
          </p>
        </div>

        {filteredExams.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredExams.map((exam) => (
              <div
                key={exam._id}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
              >
                <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500" />

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                      Examination
                    </span>

                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle[exam.status] || "bg-slate-100 text-slate-600"}`}>
                      {exam.status || "Unknown"}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold leading-snug text-slate-900">
                    {exam.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-relaxed text-slate-500">
                    {exam.description}
                  </p>

                  <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4">
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Timer size={17} className="text-indigo-500" />
                      <span>
                        Duration:{" "}
                        <strong className="text-slate-800">
                          {exam.duration} minutes
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Award size={17} className="text-blue-500" />
                      <span>
                        Total marks:{" "}
                        <strong className="text-slate-800">
                          {exam.totalMarks}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Target size={17} className="text-emerald-500" />
                      <span>
                        Passing marks:{" "}
                        <strong className="text-slate-800">
                          {exam.passingMarks}
                        </strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <CalendarDays size={17} className="text-amber-500" />
                      <span>
                        Deadline:{" "}
                        <strong className="text-slate-800">
                          {exam.deadline
                            ? new Date(exam.deadline).toLocaleDateString()
                            : "Not specified"}
                        </strong>
                      </span>
                    </div>

                    {admin && (
                      <div className="flex items-center gap-3 border-t border-slate-200 pt-3 text-sm text-slate-600">
                        <UserRound size={17} className="text-indigo-500" />
                        <span>
                          Intern:{" "}
                          <strong className="text-slate-800">
                            {exam.assignedTo?.name || "Intern"}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                    <button
                      onClick={() => setSelected(exam)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                      <Eye size={16} />
                      View details
                    </button>

                    {admin && (
                      <>
                        <button
                          title="Edit exam"
                          onClick={() => editExam(exam)}
                          className="grid h-10 w-10 place-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete exam"
                          onClick={() => removeExam(exam._id)}
                          className="grid h-10 w-10 place-items-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition hover:bg-rose-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <FileQuestion size={28} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              No examinations found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search || filter !== "all"
                ? "Try changing your search or filter."
                : "There are no examinations available yet."}
            </p>

            {admin && !search && filter === "all" && (
              <button
                onClick={() => {
                  resetForm();
                  setOpen(true);
                }}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
              >
                <Plus size={17} />
                Create your first exam
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit exam modal */}
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          resetForm();
        }}
        title={editing ? "Edit examination" : "Create new examination"}
      >
        <form
          onSubmit={createOrUpdate}
          className="max-h-[70vh] space-y-5 overflow-y-auto pr-1"
        >
          <div className="rounded-xl bg-indigo-50 p-4">
            <p className="text-sm font-semibold text-indigo-900">
              Examination details
            </p>
            <p className="mt-1 text-xs text-indigo-700">
              Enter exam information, assign an intern and prepare questions.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Exam title *
            </label>
            <input
              className="field"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. JavaScript Fundamentals"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Description *
            </label>
            <textarea
              className="field min-h-24"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the examination..."
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Assign to intern *
            </label>
            <select
              className="field"
              required
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Select intern</option>
              {interns.map((intern) => (
                <option key={intern._id} value={intern._id}>
                  {intern.name} — {intern.email}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Duration (minutes) *
              </label>
              <input
                className="field"
                type="number"
                min="1"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Deadline *
              </label>
              <input
                className="field"
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Total marks *
              </label>
              <input
                className="field"
                type="number"
                min="1"
                required
                value={form.totalMarks}
                onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-600">
                Passing marks *
              </label>
              <input
                className="field"
                type="number"
                min="0"
                required
                value={form.passingMarks}
                onChange={(e) => setForm({ ...form, passingMarks: e.target.value })}
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">
                  Exam questions
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Add multiple-choice questions and select correct answers.
                </p>
              </div>

              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                {form.questions.length} questions
              </span>
            </div>

            {form.questions.map((question, index) => (
              <div
                key={index}
                className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-800">
                    Question {index + 1}
                  </h4>

                  <button
                    type="button"
                    onClick={() => removeQuestion(index)}
                    className="text-rose-500 hover:text-rose-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Question *
                </label>

                <textarea
                  className="field mb-4 min-h-20 bg-white"
                  required
                  value={question.question}
                  onChange={(e) =>
                    updateQuestion(index, "question", e.target.value)
                  }
                  placeholder="Write your question..."
                />

                <div className="space-y-3">
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex}>
                      <label className="mb-1 block text-xs font-medium text-slate-500">
                        Option {optionIndex + 1}
                      </label>

                      <input
                        className="field bg-white"
                        required
                        value={option}
                        onChange={(e) =>
                          updateOption(index, optionIndex, e.target.value)
                        }
                        placeholder={`Enter option ${optionIndex + 1}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Correct answer *
                    </label>
                    <select
                      className="field bg-white"
                      required
                      value={question.correctAnswer}
                      onChange={(e) =>
                        updateQuestion(index, "correctAnswer", e.target.value)
                      }
                    >
                      <option value="">Select correct option</option>
                      {question.options.map((option, optionIndex) => (
                        <option
                          key={optionIndex}
                          value={option}
                          disabled={!option.trim()}
                        >
                          {`Option ${optionIndex + 1}: ${option || "(empty)"}`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-slate-600">
                      Marks *
                    </label>
                    <input
                      className="field bg-white"
                      type="number"
                      min="1"
                      required
                      value={question.marks}
                      onChange={(e) =>
                        updateQuestion(index, "marks", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addQuestion}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <Plus size={17} />
              Add another question
            </button>

            <p className="mt-3 text-xs text-slate-500">
              Total question marks:{" "}
              <strong>
                {form.questions.reduce(
                  (sum, q) => sum + Number(q.marks || 0),
                  0
                )}
              </strong>
              {" "} / {form.totalMarks}
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              onClick={() => {
                setOpen(false);
                resetForm();
              }}
            >
              Cancel
            </button>

            <button
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus size={16} />
              {busy
                ? "Saving..."
                : editing
                  ? "Update exam"
                  : "Create exam"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Exam details / attempt modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title || "Exam details"}
      >
        {selected && (
          admin ? (
            <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
              <div className="rounded-xl bg-indigo-50 p-4">
                <h3 className="font-bold text-indigo-900">
                  Examination details
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-indigo-800">
                  {selected.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <Timer size={20} className="text-indigo-600" />
                  <p className="mt-2 text-xs text-slate-500">Duration</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {selected.duration} minutes
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <Award size={20} className="text-emerald-600" />
                  <p className="mt-2 text-xs text-slate-500">Total marks</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {selected.totalMarks}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-bold text-slate-900">
                  Examination questions
                </h3>

                {selected.questions?.length ? (
                  selected.questions.map((question, index) => (
                    <div
                      key={question._id || index}
                      className="mb-3 rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">
                          {index + 1}. {question.question}
                        </p>

                        <span className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">
                          {question.marks} marks
                        </span>
                      </div>

                      <div className="mt-3 space-y-2">
                        {question.options?.map((option, optionIndex) => (
                          <div
                            key={optionIndex}
                            className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"
                          >
                            {String.fromCharCode(65 + optionIndex)}. {option}
                          </div>
                        ))}
                      </div>

                      {question.correctAnswer && (
                        <p className="mt-3 text-xs font-semibold text-emerald-700">
                          Correct answer: {question.correctAnswer}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No questions are available.
                  </p>
                )}
              </div>

              <button
                onClick={() => setSelected(null)}
                className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          ) : (
            <ExamTaking
              exam={selected}
              onClose={() => setSelected(null)}
            />
          )
        )}
      </Modal>
    </div>
  );
}

/* =====================================================
   INTERN EXAM TAKING COMPONENT
===================================================== */

function ExamTaking({ exam, onClose }) {
  const [attemptId, setAttemptId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [expiresAt, setExpiresAt] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const [started, setStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const startExam = async () => {
    setStarting(true);

    try {
      const response = await api.post(`/exams/${exam._id}/start`);
      const data = response.data;

      const attempt = data.attempt || {};
      const receivedQuestions = data.questions || attempt.questions || [];

      if (!data.attemptId && !attempt._id) {
        throw new Error("The server did not return an attempt ID.");
      }

      const id = data.attemptId || attempt._id;

      setAttemptId(id);
      setQuestions(receivedQuestions);
      setExpiresAt(data.expiresAt || attempt.expiresAt || null);

      if (attempt.answers?.length) {
        const savedAnswers = {};

        attempt.answers.forEach((answer) => {
          savedAnswers[answer.questionId] = answer.selectedOption;
        });

        setAnswers(savedAnswers);
      }

      if (data.expiresAt || attempt.expiresAt) {
        const end = new Date(
          data.expiresAt || attempt.expiresAt
        ).getTime();

        setRemaining(
          Math.max(0, Math.floor((end - Date.now()) / 1000))
        );
      } else {
        setRemaining(Number(exam.duration || 30) * 60);
      }

      setStarted(true);
      toast.success("Examination started");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        "Could not start examination"
      );
    } finally {
      setStarting(false);
    }
  };

  const submitExam = useCallback(async (automatic = false) => {
    if (!attemptId || submitting || result) return;

    if (!automatic) {
      const confirmed = window.confirm(
        "Are you sure you want to submit your examination?"
      );

      if (!confirmed) return;
    }

    setSubmitting(true);

    try {
     const formattedAnswers = questions.map((question, index) => ({
  questionIndex: index,
  selectedOption: answers[question._id] || ""
}));

      const response = await api.post(
        `/exams/attempts/${attemptId}/submit`,
        { answers: formattedAnswers }
      );

      const data = response.data.result || response.data.attempt || response.data;

      setResult(data);
      toast.success(
        automatic
          ? "Time is over. Your exam was submitted."
          : "Examination submitted successfully"
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Could not submit examination. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, submitting, result, questions, answers]);

  useEffect(() => {
    if (!started || !expiresAt || result) return;

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
      );

      setRemaining(seconds);

      if (seconds <= 0) {
        submitExam(true);
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [started, expiresAt, result, submitExam]);

  useEffect(() => {
    if (!started || expiresAt || result) return;

    const interval = setInterval(() => {
      setRemaining((previous) => {
        if (previous <= 1) {
          clearInterval(interval);
          submitExam(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [started, expiresAt, result, submitExam]);

  const selectAnswer = (questionId, option) => {
    if (submitting || result) return;

    setAnswers((previous) => ({
      ...previous,
      [questionId]: option
    }));
  };

  const answeredCount = questions.filter(
    (question) => answers[question._id]
  ).length;

  if (result) {
    const score = result.score ?? result.marksObtained ?? 0;
    const total = result.totalMarks ?? exam.totalMarks ?? 0;
    const percentage =
      result.percentage ??
      (total > 0 ? Math.round((score / total) * 100) : 0);

    const passed =
      result.passed ??
      (score >= Number(exam.passingMarks || 0));

    return (
      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        <div className={`rounded-2xl p-6 text-center ${
          passed
            ? "bg-emerald-50"
            : "bg-rose-50"
        }`}>
          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${
            passed
              ? "bg-emerald-100 text-emerald-600"
              : "bg-rose-100 text-rose-600"
          }`}>
            {passed
              ? <CheckCircle2 size={34} />
              : <AlertCircle size={34} />}
          </div>

          <h2 className="mt-4 text-2xl font-bold text-slate-900">
            {passed ? "Congratulations!" : "Exam completed"}
          </h2>

          <p className={`mt-2 text-sm font-semibold ${
            passed ? "text-emerald-700" : "text-rose-700"
          }`}>
            {passed ? "You passed the examination." : "You did not reach the passing marks."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-xs text-slate-500">Your score</p>
            <p className="mt-2 text-3xl font-bold text-indigo-600">
              {score} / {total}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-xs text-slate-500">Percentage</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {percentage}%
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Passing marks</span>
            <strong className="text-slate-900">
              {exam.passingMarks}
            </strong>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{
                width: `${Math.min(100, Math.max(0, percentage))}%`
              }}
            />
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Close results
        </button>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
        <div className="rounded-xl bg-indigo-50 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
            <BookOpen size={18} />
            Examination instructions
          </div>

          <p className="mt-3 text-sm leading-relaxed text-indigo-800">
            {exam.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 p-4">
            <Timer size={21} className="text-indigo-600" />
            <p className="mt-2 text-xs text-slate-500">Time allowed</p>
            <p className="mt-1 font-bold text-slate-900">
              {exam.duration} minutes
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <FileQuestion size={21} className="text-blue-600" />
            <p className="mt-2 text-xs text-slate-500">Questions</p>
            <p className="mt-1 font-bold text-slate-900">
              {exam.questions?.length || "Available after starting"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <Award size={21} className="text-emerald-600" />
            <p className="mt-2 text-xs text-slate-500">Total marks</p>
            <p className="mt-1 font-bold text-slate-900">
              {exam.totalMarks}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <Target size={21} className="text-amber-600" />
            <p className="mt-2 text-xs text-slate-500">Passing marks</p>
            <p className="mt-1 font-bold text-slate-900">
              {exam.passingMarks}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
            <AlertCircle size={17} />
            Before you start
          </div>

          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-700">
            <li>Make sure you have enough time to complete the exam.</li>
            <li>Select one answer for each multiple-choice question.</li>
            <li>Your examination will be submitted when the timer expires.</li>
            <li>Once submitted, you cannot change your answers.</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            onClick={startExam}
            disabled={starting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60"
          >
            <Play size={17} />
            {starting ? "Starting..." : "Start examination"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
      {/* Timer */}
      <div className={`sticky top-0 z-10 flex items-center justify-between rounded-xl border p-4 ${
        remaining <= 60
          ? "border-rose-200 bg-rose-50"
          : "border-indigo-200 bg-indigo-50"
      }`}>
        <div>
          <p className="text-xs font-semibold text-slate-500">
            Time remaining
          </p>

          <p className={`mt-1 text-2xl font-bold tabular-nums ${
            remaining <= 60 ? "text-rose-600" : "text-indigo-700"
          }`}>
            {formatTime(remaining)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500">Answered</p>
          <p className="mt-1 font-bold text-slate-900">
            {answeredCount} / {questions.length}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{
            width: `${questions.length
              ? (answeredCount / questions.length) * 100
              : 0}%`
          }}
        />
      </div>

      {/* Questions */}
      {questions.length > 0 ? (
        questions.map((question, index) => (
          <div
            key={question._id || index}
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-bold leading-relaxed text-slate-900">
                Question {index + 1}. {question.question}
              </h3>

              <span className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">
                {question.marks} marks
              </span>
            </div>

            <div className="mt-4 space-y-2">
              {question.options?.map((option, optionIndex) => {
                const checked = answers[question._id] === option;

                return (
                  <button
                    type="button"
                    key={optionIndex}
                    disabled={submitting}
                    onClick={() => selectAnswer(question._id, option)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${
                      checked
                        ? "border-indigo-500 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-100"
                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                      checked
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}>
                      {String.fromCharCode(65 + optionIndex)}
                    </span>

                    <span className="flex-1">{option}</span>

                    {checked && (
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-indigo-600"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))
      ) : (
        <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          No questions were returned by the server. Please contact the administrator.
        </div>
      )}

      {/* Submission */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Ready to submit?
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {questions.length - answeredCount} unanswered questions.
            </p>
          </div>

          <button
            onClick={() => submitExam(false)}
            disabled={submitting || !questions.length}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            <Send size={16} />
            {submitting ? "Submitting..." : "Submit exam"}
          </button>
        </div>
      </div>
    </div>
  );
}
