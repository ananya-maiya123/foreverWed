import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function DeleteAccount() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.delete("/account", { data: { confirm, password: password || null } });
      toast.success("Your account has been deleted");
      navigate("/");
      setUser(false);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
      setBusy(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button data-testid="delete-account-btn" className="text-xs text-wed-muted underline">Delete my account</button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This permanently removes your account, wedding website, photos and all RSVPs. It cannot be undone, and the payment is not refunded automatically.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="delete-password">Password (leave empty if you only use Google sign-in)</Label>
            <Input id="delete-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="delete-confirm">Type DELETE to confirm</Label>
            <Input id="delete-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          <Button data-testid="delete-account-confirm" type="submit" variant="destructive" disabled={busy || confirm !== "DELETE"} className="w-full">
            Delete everything
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
