import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";

export default function Auth() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [searchParams] = useSearchParams();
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
      toast.success("Welcome to ForeverBegins");
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-wed-bg font-body">
      <div className="relative hidden lg:block">
        <img
          src="https://images.unsplash.com/photo-1769812344142-00c7f6584885?crop=entropy&cs=srgb&fm=jpg&q=85&w=1400"
          alt="wedding venue"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-wed-ink/30" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <div className="font-accent text-2xl">ForeverBegins</div>
          <p className="mt-3 font-display text-4xl font-light leading-tight">Begin your forever in just a few moments.</p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="font-accent text-xl">Forever<span className="text-wed-accent">Wed</span></Link>
          <h1 className="mt-8 font-display text-4xl font-light">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-wed-muted text-sm">
            {mode === "login" ? "Sign in to manage your wedding website." : "Create your account, then unlock building for a one-time ₹1499."}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === "register" && (
              <div>
                <Label className="text-xs uppercase tracking-wider text-wed-muted">Your Name</Label>
                <Input data-testid="auth-name-input" value={form.name} onChange={change("name")} required
                  className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
              </div>
            )}
            <div>
              <Label className="text-xs uppercase tracking-wider text-wed-muted">Email</Label>
              <Input data-testid="auth-email-input" type="email" autoComplete="email" value={form.email} onChange={change("email")} required
                className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
            </div>
            <div>
              <Label className="text-xs uppercase tracking-wider text-wed-muted">Password</Label>
              <Input data-testid="auth-password-input" type="password" value={form.password} onChange={change("password")} required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "login" ? undefined : 8} maxLength={mode === "login" ? undefined : 72}
                className="mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent" />
            </div>
            {mode === "login" ? (
              <Link to="/reset-password" data-testid="forgot-password-link" className="block text-sm text-wed-accent">Forgot your password?</Link>
            ) : (
              <p className="text-xs text-wed-muted">Use at least 8 characters.</p>
            )}
            <Button data-testid="auth-submit-btn" type="submit" disabled={loading}
              className="w-full rounded-full bg-wed-accent hover:bg-wed-ink text-white h-11">
              {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-4 text-xs text-wed-muted">
            <div className="h-px flex-1 bg-wed-line" /> OR <div className="h-px flex-1 bg-wed-line" />
          </div>

          <Button data-testid="google-login-btn" onClick={googleLogin} variant="outline"
            className="w-full rounded-full h-11 border-wed-line gap-3">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="g" className="h-5 w-5" />
            Continue with Google
          </Button>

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
