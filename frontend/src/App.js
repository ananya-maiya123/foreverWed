import "@/App.css";
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigationType } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Home from "@/pages/Home";
import { EVENTS } from "@/lib/events";

// Loaded on demand, so guests opening an invitation do not download the editor.
const Auth = lazy(() => import("@/pages/Auth"));
const EventPage = lazy(() => import("@/pages/EventPage"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Invitations = lazy(() => import("@/pages/Invitations"));
const Start = lazy(() => import("@/pages/Start"));
const CreateCard = lazy(() => import("@/pages/CreateCard"));
const Plans = lazy(() => import("@/pages/Plans"));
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

// A new page opens at its top, not where the last one was scrolled to.
function StartAtTop() {
  const { pathname } = useLocation();
  const how = useNavigationType();
  useEffect(() => { if (how !== "POP") window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname, how]);
  return null;
}

function AppRouter() {
  return (
    <>
    <StartAtTop />
    <Suspense fallback={<PageMessage>Loading…</PageMessage>}>
    <Routes>
      <Route path="/" element={<Home />} />
      {EVENTS.map((e) => <Route key={e.key} path={e.path} element={<EventPage key={e.key} type={e.key} />} />)}
      <Route path="/create" element={<CreateCard />} />
      <Route path="/plans" element={<Plans />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/reset-password" element={<PasswordReset />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/invitations" element={<ProtectedRoute><Invitations /></ProtectedRoute>} />
      <Route path="/start" element={<ProtectedRoute><Start /></ProtectedRoute>} />
      <Route path="/preview" element={<ProtectedRoute><PublicWedding preview /></ProtectedRoute>} />
      <Route path="/w/:slug" element={<PublicWedding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
    </>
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
