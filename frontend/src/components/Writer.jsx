import { createContext, useContext, useId, useState } from "react";
import { Loader2, PenLine } from "lucide-react";
import { toast } from "sonner";
import { api, forInvitation, formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// The AI writing helper. The server says whether it is on, and writes only these texts (backend/writer.py).
// Nothing reaches guests by itself: the host reads the draft, puts it in the box, and saves.
export const WriterContext = createContext(null);

const ASK = {
  "hero.welcome_message": "Both families are hosting. Three days in Udaipur. We want everyone to dance.",
  "events.description": "Mehendi in the garden, chaat stall, live dhol from 5",
  "story.description": "Met in the college canteen, fought over the last samosa, friends for four years",
  "gifts.message": "No gifts please, just come and bless us",
  "thanks.message": "Everyone danced till midnight, thank the cousins who came from far away",
};
const STYLES = [["emotional", "Emotional"], ["royal", "Royal"], ["funny", "Funny"], ["simple", "Simple"]];
const MAX_NOTES = 600;

export const canWrite = (section, field) => `${section}.${field}` in ASK;

export default function Writer({ section, field, title, value, onUse }) {
  const writer = useContext(WriterContext);
  const id = useId();
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [style, setStyle] = useState("emotional");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  if (!writer) return null;

  const start = () => {
    if (!notes) setNotes(value.slice(0, MAX_NOTES)); // what they wrote so far is the best start
    setOpen(!open);
  };
  const write = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/wedding/write", { section, field, style, notes, title: (title || "").slice(0, 200), previous: draft }, forInvitation(writer.invitation));
      setDraft(data.text);
      writer.setLeft(data.left);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };
  const use = () => {
    onUse(draft);
    setDraft("");
    setNotes("");
    setOpen(false);
    toast.success("Added. Change anything you like, then save.");
  };

  return (
    <div className="mt-2">
      <button type="button" data-testid={`write-${field}`} aria-expanded={open} aria-controls={id} onClick={start}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-wed-accent hover:bg-wed-surface">
        <PenLine aria-hidden="true" className="h-4 w-4" /> Write it for me
      </button>
      {open && (
        <div id={id} data-testid="writer" className="mt-1 rounded-xl border border-wed-gold/60 bg-[#fdf5e3] p-4 sm:p-5">
          {!writer.open ? (
            <>
              <p className="font-display text-xl">Tell us a few words, and we write the rest</p>
              <p className="mt-1 text-sm">The writing helper is part of Premium.</p>
              <Button type="button" data-testid="writer-plans" onClick={writer.seePlans} className="mt-3 rounded-full bg-wed-accent hover:bg-wed-ink text-white">See plans</Button>
            </>
          ) : (
            <>
              <Label htmlFor={`${id}-notes`} className="text-sm">Your notes, in a few rough words</Label>
              <Textarea id={`${id}-notes`} data-testid="writer-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={MAX_NOTES} rows={3}
                placeholder={ASK[`${section}.${field}`]} className="mt-2 bg-white border-wed-line" />
              <fieldset className="mt-3">
                <legend className="text-sm">Style</legend>
                <div className="mt-1 flex flex-wrap gap-2">
                  {STYLES.map(([key, label]) => (
                    <label key={key} className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-sm focus-within:ring-2 focus-within:ring-wed-accent focus-within:ring-offset-2 ${style === key ? "border-wed-accent bg-wed-accent text-white" : "border-wed-line bg-white"}`}>
                      <input type="radio" name={`${id}-style`} value={key} checked={style === key} onChange={() => setStyle(key)} className="sr-only" /> {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div aria-live="polite">
                {draft && <p data-testid="writer-draft" className="mt-4 whitespace-pre-line rounded-lg bg-white p-4 leading-relaxed [overflow-wrap:anywhere]">{draft}</p>}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {draft && <Button type="button" data-testid="writer-use" disabled={busy} onClick={use} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white">{value.trim() ? "Replace my text" : "Use this"}</Button>}
                <Button type="button" data-testid="writer-go" variant={draft ? "outline" : "default"} disabled={busy || notes.trim().length < 3 || !writer.left} onClick={write}
                  className={`gap-2 rounded-full ${draft ? "border-wed-line bg-white" : "bg-wed-accent hover:bg-wed-ink text-white"}`}>
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />} {busy ? "Writing…" : draft ? "Try another version" : "Write"}
                </Button>
              </div>
              {writer.left <= 5 && (
                <p data-testid="writer-left" className="mt-3 text-sm">
                  {writer.left ? `You have ${writer.left} more AI ${writer.left === 1 ? "draft" : "drafts"} for this invitation.` : "You have used all the AI drafts for this invitation."} You can still edit your text as much as you like.
                </p>
              )}
              <p className="mt-3 text-xs text-wed-muted">Written by AI, so check names and facts. Your names and notes are sent to Anthropic, the company behind Claude, to write this.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
