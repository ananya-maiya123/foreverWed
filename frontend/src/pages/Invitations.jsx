import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Copy, Loader2, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import ThemeScene from "@/components/ThemeScenes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { api, formatApiError } from "@/lib/api";
import { EVENTS, eventOf } from "@/lib/events";
import { PLAN_NAMES } from "@/lib/plans";
import { themeOf } from "@/lib/themes";

const titleOf = (item) => item.title || `New ${eventOf(item.event_type).one} invitation`;
const dayOf = (date) => {
  const d = new Date(date);
  return date && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "No date yet";
};

function DeleteDialog({ item, onClose, onDeleted }) {
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const typed = !!item.plan; // guests may already have the link, so ask for more than a click
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.delete(`/invitations/${item.id}`, { data: { confirm: "DELETE" } });
      toast.success("Invitation deleted");
      onDeleted();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
      setBusy(false);
    }
  };
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{titleOf(item)}”?</DialogTitle>
          <DialogDescription>
            This permanently removes this invitation, its photos and its RSVPs. {item.plan && "Its link will stop working. "}{item.is_paid && "The payment is not refunded automatically. "}Your other invitations are not affected.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {typed && (
            <div>
              <Label htmlFor="delete-invitation">Type DELETE to confirm</Label>
              <Input id="delete-invitation" className="mt-2" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          )}
          <Button data-testid="delete-invitation-confirm" type="submit" variant="destructive" disabled={busy || (typed && confirm !== "DELETE")} className="w-full">Delete invitation</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Invitations() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [picking, setPicking] = useState(false);
  // Someone who came from an event's page, such as Birthdays.
  const asked = EVENTS.find((e) => e.key === params.get("new"));

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setItems((await api.get("/invitations")).data);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const closePicker = () => { setPicking(false); setParams({}, { replace: true }); };
  const create = async (eventType) => {
    setBusy(true);
    try {
      const { data } = await api.post("/invitations", { event_type: eventType });
      setParams({}, { replace: true });
      navigate(`/dashboard?invitation=${data.id}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-wed-bg font-body">
      <header className="sticky top-0 z-30 bg-white border-b border-wed-line">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          <Button data-testid="logout-btn" variant="outline" size="sm" className="rounded-full border-wed-line gap-2" onClick={async () => { await logout(); navigate("/"); }}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl">My invitations</h1>
            <p className="mt-2 text-wed-muted">Each one has its own link, guest list and plan.</p>
          </div>
          <Button data-testid="new-invitation-btn" onClick={() => setPicking(true)} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white h-11 px-6 gap-2"><Plus className="h-4 w-4" /> New invitation</Button>
        </div>

        {failed && <div className="mt-10 text-wed-muted">We could not load your invitations. <button onClick={load} className="text-wed-accent underline">Try again</button></div>}
        {!items && !failed && <p className="mt-10 text-wed-muted">Loading…</p>}
        {items?.length === 0 && <p data-testid="no-invitations" className="mt-10 rounded-2xl border border-wed-line bg-white p-10 text-center text-wed-muted">You have no invitations yet. Tap “New invitation” to start one.</p>}

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items?.map((item) => {
            const theme = themeOf(item.theme);
            return (
              <li key={item.id} data-testid="invitation-card" className="flex flex-col overflow-hidden rounded-3xl border border-wed-line bg-white">
                <Link to={`/dashboard?invitation=${item.id}`} aria-label={`Edit ${titleOf(item)}`} className="relative block h-40" style={{ ...theme.vars, color: theme.scene["--s-text"] }}>
                  <ThemeScene theme={theme.key} colors={theme.scene} />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-wed-muted">{eventOf(item.event_type).plural}</span>
                    <span data-testid="invitation-status" className={`rounded-full px-3 py-1 ${item.is_live ? "bg-wed-accent text-white" : "bg-wed-sage"}`}>{item.is_live ? "Live" : item.plan ? "Offline" : "Draft"}</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl [overflow-wrap:anywhere]">{titleOf(item)}</h2>
                  <p className="mt-1 mb-5 text-sm text-wed-muted">{dayOf(item.date)}{item.plan && ` · ${PLAN_NAMES[item.plan]} plan · ${item.rsvps} ${item.rsvps === 1 ? "RSVP" : "RSVPs"}`}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-2">
                    <Button asChild className="rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2"><Link to={`/dashboard?invitation=${item.id}`} data-testid="open-invitation"><Pencil className="h-4 w-4" /> Open</Link></Button>
                    {item.is_live && <Button variant="outline" className="rounded-full border-wed-line gap-2" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/w/${item.slug}`); toast.success("Link copied"); }}><Copy className="h-4 w-4" /> Copy link</Button>}
                    <Button variant="ghost" size="icon" data-testid="delete-invitation" aria-label={`Delete ${titleOf(item)}`} onClick={() => setDeleting(item)} className="ml-auto rounded-full text-wed-muted"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      {deleting && <DeleteDialog item={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); load(); }} />}

      <Dialog open={picking || !!asked} onOpenChange={(open) => !open && closePicker()}>
        <DialogContent className="max-w-3xl max-h-[92dvh] overflow-y-auto bg-wed-bg text-wed-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">{asked && !picking ? `Start ${/^[aeiou]/.test(asked.one) ? "an" : "a"} ${asked.one} invitation?` : "What are you celebrating?"}</DialogTitle>
            <DialogDescription className="text-wed-muted">{asked && !picking ? "It will be a separate invitation. The ones you already have stay as they are." : "This starts a separate invitation. You can still change the type of event until you publish."}</DialogDescription>
          </DialogHeader>
          {asked && !picking ? (
            <div className="flex flex-wrap gap-3">
              <Button data-testid="start-asked" disabled={busy} onClick={() => create(asked.key)} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Start it</Button>
              <Button variant="outline" onClick={closePicker} className="rounded-full border-wed-line">Not now</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {EVENTS.map((e) => {
                const t = themeOf(e.theme);
                return (
                  <button key={e.key} type="button" data-testid={`new-${e.key}`} disabled={busy} onClick={() => create(e.key)} className="overflow-hidden rounded-2xl border-2 border-wed-line bg-white text-left transition-colors hover:border-wed-accent disabled:opacity-50">
                    <div className="relative h-24"><ThemeScene theme={t.key} colors={t.scene} /></div>
                    <span className="block px-3 py-3 text-sm">{e.plural}</span>
                  </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
