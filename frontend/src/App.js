import "@/App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Landing from "@/pages/Landing";

// Loaded on demand, so guests opening an invitation do not download the editor.
const Auth = lazy(() => import("@/pages/Auth"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const PasswordReset = lazy(() => import("@/pages/PasswordReset"));
const PublicWedding = lazy(() => import("@/pages/PublicWedding"));

function PageMessage({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-wed-bg">
      <p className="font-display text-2xl text-wed-muted">{children}</p>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageMessage>Loading…</PageMessage>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function AppRouter() {
  return (
    <Suspense fallback={<PageMessage>Loading…</PageMessage>}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/reset-password" element={<PasswordReset />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/preview" element={<ProtectedRoute><PublicWedding preview /></ProtectedRoute>} />
      <Route path="/w/:slug" element={<PublicWedding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}

function App() {
  return (
    // Switch screens at once, so fast typing never lands in the previous section.
    <BrowserRouter useTransitions={false}>
      <AuthProvider>
        <AppRouter />
        <Toaster position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
