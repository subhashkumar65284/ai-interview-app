import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import InterviewSetup from "./pages/InterviewSetup.jsx";
import InterviewSession from "./pages/InterviewSession.jsx";
import InterviewReport from "./pages/InterviewReport.jsx";
import History from "./pages/History.jsx";

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-ink flex flex-col md:flex-row">
      <Sidebar />
      <main className="flex-1">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interviews/new"
        element={
          <ProtectedRoute>
            <AppLayout>
              <InterviewSetup />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interviews/:id"
        element={
          <ProtectedRoute>
            <AppLayout>
              <InterviewSession />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/interviews/:id/report"
        element={
          <ProtectedRoute>
            <AppLayout>
              <InterviewReport />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <AppLayout>
              <History />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
