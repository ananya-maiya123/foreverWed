import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const inputClass =
  "mt-2 bg-transparent border-0 border-b border-wed-line rounded-none px-0 focus-visible:ring-0 focus-visible:border-wed-accent";

// Asks for an email address; with a #token from the emailed link, asks for the new password.
export default function PasswordReset() {
  const navigate = useNavigate();
  const [token] = useState(() => window.location.hash.match(/token=([\w-]+)/)?.[1]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  // Keep the one-time token out of the address bar and history.
  useEffect(() => {
    if (token) window.history.replaceState(null, "", window.location.pathname);
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (token) {
        await api.post("/auth/reset-password", { token, password: value });
        toast.success("Password changed. Please sign in.");
        navigate("/auth");
      } else {
        await api.post("/auth/forgot-password", { email: value });
        setSent(true);
      }
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-wed-bg font-body p-6">
      <div className="w-full max-w-md">
        <h1 className="font-display text-4xl font-light">{token ? "Choose a new password" : "Reset your password"}</h1>
        {sent ? (
          <p data-testid="reset-sent" className="mt-6 text-wed-muted">
            If that email has an account, a reset link is on its way. It expires in 30 minutes.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <Label htmlFor="reset-value" className="text-xs uppercase tracking-wider text-wed-muted">
                {token ? "New password (at least 8 characters)" : "Email"}
              </Label>
              {token ? (
                <Input id="reset-value" data-testid="reset-password-input" type="password" autoComplete="new-password"
                  minLength={8} maxLength={72} required value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
              ) : (
                <Input id="reset-value" data-testid="reset-email-input" type="email" autoComplete="email"
                  required value={value} onChange={(e) => setValue(e.target.value)} className={inputClass} />
              )}
            </div>
            <Button data-testid="reset-submit-btn" type="submit" disabled={busy} className="w-full rounded-full bg-wed-accent hover:bg-wed-ink text-white h-11">
              {busy ? "Please wait…" : token ? "Save Password" : "Send Reset Link"}
            </Button>
          </form>
        )}
        <Link to="/auth" className="mt-8 block text-sm text-wed-accent">Back to sign in</Link>
      </div>
    </div>
  );
}
