
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Payments from "./pages/Payments";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Interns from "./pages/Interns";
import Tasks from "./pages/Tasks";
import Submissions from "./pages/Submissions";
import Exams from "./pages/Exams";
import ExamResults from "./pages/ExamResults";
import Performance from "./pages/Performance";
import Announcements from "./pages/Announcements";
import Projects from "./pages/Projects";
import Attendance from "./pages/Attendance";
import Support from "./pages/Support";

function ComingSoon({ title }) {
  return (
    <div className="p-5 md:p-8">
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-700 to-violet-600 p-8 text-white shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
          InternFlow Workspace
        </p>
        <h1 className="mt-3 text-3xl font-bold">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">
          This section is being prepared. Its features will be added in the next development phase.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#182033",
            color: "#ffffff",
            border: "1px solid #334155",
            borderRadius: "12px"
          }
        }}
      />

      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <Login />}
        />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />

          <Route
            path="/interns"
            element={
              <ProtectedRoute role="admin">
                <Interns />
              </ProtectedRoute>
            }
          />

          <Route path="/tasks" element={<Tasks />} />
          <Route path="/submissions" element={<Submissions />} />
          <Route path="/exams" element={<Exams />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/support" element={<Support />} />

          <Route
            path="/exam-results"
            element={
              <ProtectedRoute role="admin">
                <ExamResults />
              </ProtectedRoute>
            }
          />

          <Route
            path="/performance"
            element={<Performance />}
          />

          <Route
            path="/help-desk"
            element={<ComingSoon title="Help Desk" />}
          />
        </Route>
        <Route path="/payments" element={<Payments />} />

        <Route
          path="*"
          element={
            <Navigate to={user ? "/dashboard" : "/login"} replace />
          }
        />
      </Routes>
    </>
  );
}
