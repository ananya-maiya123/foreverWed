import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Scene, { Pavilion } from "@/components/Scene";
import { BRAND_SCENE } from "@/lib/themes";
import { EVENTS } from "@/lib/events";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";

export default function Auth() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [searchParams] = useSearchParams();
  const event = EVENTS.find((e) => e.key === searchParams.get("event"));
  const [mode, setMode] = useState(searchParams.get("mode") === "signup" ? "register" : "login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const change = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      toast.success("Welcome to ForeverWed");
      navigate(event ? `/${searchParams.get("buy") ? "plans" : "create"}?event=${event.key}` : "/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-2 bg-wed-bg font-body">
      <div className="relative isolate h-44 sm:h-56 lg:h-auto text-white">
        <Scene colors={BRAND_SCENE} className="-z-10">
          <Pavilion className="hidden lg:block absolute bottom-[-1%] left-1/2 -translate-x-1/2 h-[60%]" />
        </Scene>
        <p className="hidden lg:block absolute top-[21%] inset-x-12 text-center font-display text-5xl leading-[1.05] text-balance">It all begins with an invitation</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="font-brand text-2xl text-wed-accent">ForeverWed</Link>
          <h1 className="mt-8 font-display text-4xl">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-wed-muted text-sm">
            {mode === "login" ? "Sign in to manage your invitation." : searchParams.get("buy") ? "One step before you pay. Your invitation details are saved." : "Keep your invitations in one place."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === "register" && (
              <div>
                <Label className="text-sm text-wed-ink">Your Name</Label>
                <Input data-testid="auth-name-input" value={form.name} onChange={change("name")} required
                  className="mt-2 h-12 rounded-xl border-wed-line bg-white px-4 text-base" />
              </div>
            )}
            <div>
              <Label className="text-sm text-wed-ink">Email</Label>
              <Input data-testid="auth-email-input" type="email" autoComplete="email" value={form.email} onChange={change("email")} required
                className="mt-2 h-12 rounded-xl border-wed-line bg-white px-4 text-base" />
            </div>
            <div>
              <Label className="text-sm text-wed-ink">Password</Label>
              <Input data-testid="auth-password-input" type="password" value={form.password} onChange={change("password")} required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "login" ? undefined : 8} maxLength={mode === "login" ? undefined : 72}
                className="mt-2 h-12 rounded-xl border-wed-line bg-white px-4 text-base" />
            </div>
            {mode === "login" ? (
              <Link to="/reset-password" data-testid="forgot-password-link" className="block text-sm text-wed-accent">Forgot your password?</Link>
            ) : (
              <p className="text-xs text-wed-muted">Use at least 8 characters.</p>
            )}
            <Button data-testid="auth-submit-btn" type="submit" disabled={loading}
              className="w-full rounded-full bg-wed-accent hover:bg-wed-ink text-white h-12 text-base">
              {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-wed-muted">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button
              data-testid="auth-toggle-btn"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-wed-accent font-medium"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
