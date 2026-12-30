import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, ChevronLeft, Download, Loader2, Share2 } from "lucide-react";
import EventChoice from "@/components/EventChoice";
import FreeCard, { CARD } from "@/components/FreeCard";
import { usePageTitle } from "@/components/SiteParts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { cardPicture, missing, saveCard, savedCard } from "@/lib/card";
import { EVENTS, namesOf } from "@/lib/events";

const LINE = "bg-white border-wed-line";

function Maker({ event }) {
  const navigate = useNavigate();
  const [card, setCard] = useState(() => savedCard(event.key));
  const [busy, setBusy] = useState(false);
  const picture = useRef(null);
  const e = event.editor;
  const home = event.key === "housewarming";
  useEffect(() => saveCard(event.key, card), [event.key, card]);

  const field = (key, label, props = {}) => {
    const Box = props.rows ? Textarea : Input;
    return (
      <div>
        <Label htmlFor={`card-${key}`}>{label}</Label>
        <Box id={`card-${key}`} data-testid={`card-${key}`} className={`mt-2 ${LINE}`} value={card[key]} onChange={(ev) => setCard((c) => ({ ...c, [key]: ev.target.value }))} {...props} />
      </div>
    );
  };

  const ready = () => {
    const problem = missing(event.key, card);
    if (problem) toast.error(problem);
    return !problem;
  };

  const make = async (share) => {
    if (!ready()) return;
    setBusy(true);
    try {
      const blob = await cardPicture(picture.current, CARD.width, CARD.height);
      const name = `${namesOf(event, card).join("-").replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60) || "my"}-invitation.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch((err) => { if (err.name !== "AbortError") throw err; });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        toast.success("Your invitation is downloaded");
      }
    } catch {
      toast.error("We could not make the picture. Please try again, or use another browser.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px] items-start">
      <div className="space-y-5 rounded-2xl border border-wed-line bg-white p-6 md:p-8">
        <div className={event.both ? "grid gap-5 sm:grid-cols-2" : ""}>
          {field("bride_name", e.names[0], { placeholder: event.sample[0], maxLength: 60 })}
          {event.both && field("groom_name", e.names[1], { placeholder: event.sample[1], maxLength: 60 })}
        </div>
        {e.number && field("number", e.number[0], { placeholder: e.number[1], maxLength: 3 })}
        {field("wedding_date", e.date, { type: "datetime-local" })}
        {field("venue", home ? "Name of the house or building (optional)" : "Venue name (optional)", { placeholder: home ? "Shanti Nilaya" : "Lakeside Palace", maxLength: 80 })}
        {field("address", "Address (optional)", { rows: 2, placeholder: "12 Lake Road, Mysuru", maxLength: 120 })}
        {field("message", "A short message (optional)", { rows: 2, placeholder: e.welcome, maxLength: 140 })}
        {field("contact", "Who should guests reply to? (optional)", { placeholder: "Rohan, +91 98765 43210", maxLength: 80 })}
        <p className="text-sm text-wed-muted">You don't need an account. What you type stays in your browser.</p>
      </div>

      <div className="lg:sticky lg:top-6">
        <div className="mx-auto max-w-[340px]"><FreeCard ref={picture} eventType={event.key} card={card} /></div>
        <div className="mx-auto mt-5 flex max-w-[340px] flex-col gap-3">
          <Button data-testid="download-card" disabled={busy} onClick={() => make(false)} className="h-12 rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Download free</Button>
          {!!navigator.canShare && <Button data-testid="share-card" variant="outline" disabled={busy} onClick={() => make(true)} className="h-12 rounded-full border-wed-line gap-2"><Share2 className="h-4 w-4" /> Share</Button>}
        </div>
        <section data-testid="customise" className="mt-8 rounded-2xl bg-[#3d0614] p-6 text-white">
          <h2 className="font-display text-2xl">Want to customise it?</h2>
          <p className="mt-2 text-white/80">Turn this card into your own invitation website, with more designs, photos, a map, music and RSVPs. Your details come with you.</p>
          <Button data-testid="customise-btn" onClick={() => ready() && navigate(`/plans?event=${event.key}`)} className="mt-5 rounded-full bg-[#e3bf72] hover:bg-white text-[#2f0410] gap-2">See the plans <ArrowRight className="h-4 w-4" /></Button>
        </section>
      </div>
    </div>
  );
}

// The free invitation: choose an event, fill in a short form and download a card.
export default function CreateCard() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const event = EVENTS.find((e) => e.key === params.get("event"));
  usePageTitle("Make a free invitation card: ForeverWed", "Fill in the names, date and place, and download your invitation card. Free, with no account needed.");
  useEffect(() => { window.scrollTo(0, 0); }, [event?.key]);

  return (
    <div className="min-h-screen bg-wed-bg font-body text-wed-ink">
      <header className="bg-white border-b border-wed-line">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          <Link to={user ? "/invitations" : "/auth"} className="text-sm text-wed-accent">{user ? "My invitations" : "Sign in"}</Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8">
        {event && <button data-testid="step-back" onClick={() => setParams({})} className="-ml-2 mb-3 min-h-11 px-2 flex items-center gap-1 text-sm text-wed-accent"><ChevronLeft aria-hidden="true" className="h-5 w-5" /> Choose another event</button>}
        <h1 className="font-display text-3xl sm:text-4xl">{event ? `Make your ${event.one} invitation` : "What are you celebrating?"}</h1>
        <p className="mt-2 text-wed-muted">{event ? "Fill in the details and download your card. It's free." : "Choose an event to make a free invitation card."}</p>
        {event ? <Maker key={event.key} event={event} /> : <EventChoice onPick={(key) => setParams({ event: key })} />}
      </main>
    </div>
  );
}
