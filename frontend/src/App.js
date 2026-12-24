import "@/App.css";
import { lazy, Suspense, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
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

function AuthCallback() {
  const navigate = useNavigate();
  const { completeGoogle } = useAuth();
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;
    const hash = window.location.hash;
    const match = hash.match(/session_id=([^&]+)/);
    if (!match) {
      navigate("/auth");
      return;
    }
    completeGoogle(match[1])
      .then(() => {
        window.history.replaceState(null, "", window.location.pathname);
        navigate("/dashboard");
      })
      .catch(() => navigate("/auth"));
  }, [completeGoogle, navigate]);

  return <PageMessage>Signing you in…</PageMessage>;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageMessage>Loading…</PageMessage>;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function AppRouter() {
  const location = useLocation();
  if (location.hash?.includes("session_id=")) {
    return <AuthCallback />;
  }
  return (
    <Suspense fallback={<PageMessage>Loading…</PageMessage>}>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/reset-password" element={<PasswordReset />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/w/:slug" element={<PublicWedding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
        <Toaster position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
