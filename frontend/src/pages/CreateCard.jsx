import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, ChevronLeft, Download, Loader2, Share2 } from "lucide-react";
import FreeCard, { CARD } from "@/components/FreeCard";
import Scene, { Crest } from "@/components/Scene";
import { HEADING, SiteFooter, pageColors, startFor, usePageTitle } from "@/components/SiteParts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { EMPTY, cardPicture, missing, saveCard, savedCard } from "@/lib/card";
import { EVENTS, eventOf, namesOf } from "@/lib/events";
import { IDEAS, ideaOf } from "@/lib/ideas";
import { BRAND_SCENE } from "@/lib/themes";

const LINE = "bg-white border-wed-line";

const EXAMPLE = { ...EMPTY, wedding_date: "2027-02-14T18:30", venue: "Lakeside Palace" };

// A real card with example details, so people see what they will get.
function Sample({ to, testid, label, note, eventType, card, theme }) {
  return (
    <Link to={to} data-testid={testid} className="group block rounded-2xl outline-offset-4">
      <div aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-y-2 motion-reduce:transform-none"><FreeCard eventType={eventType} card={{ ...EXAMPLE, ...card }} theme={theme} /></div>
      <h3 className="mt-4 font-display text-lg sm:text-xl leading-snug" style={{ color: "var(--p-deep)" }}>{label}</h3>
      {note && <p className="mt-1 text-sm text-wed-muted">{note}</p>}
      <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: "var(--p-button)" }}>Make this card <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}

function Gallery() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-white font-body text-wed-ink overflow-x-clip" style={{ ...BRAND_SCENE, ...pageColors(eventOf("wedding").page.colors) }}>
      <section className="relative isolate overflow-hidden text-center text-[#fbf1dc]">
        <Scene colors={BRAND_SCENE} className="-z-10 !top-16 !-bottom-60" />
        <header style={{ background: "var(--p-night)" }}>
          <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
            <Link to="/" className="font-brand text-xl sm:text-2xl">ForeverWed</Link>
            <Link to={user ? "/invitations" : "/auth"} className="min-h-10 inline-flex items-center underline-offset-4 hover:underline">{user ? "My invitations" : "Sign in"}</Link>
          </div>
        </header>
        <div className="px-5 pt-20 pb-40 sm:pt-24 sm:pb-52">
          <Crest className="mx-auto mb-4" />
          <h1 className="mx-auto max-w-3xl font-display text-[2.05rem] sm:text-5xl leading-[1.12] text-balance">What are you celebrating?</h1>
          <p className="mx-auto mt-4 max-w-md text-lg">Pick a card, add your details and download it. It's free, and you don't need an account.</p>
        </div>
      </section>
      <section className="pb-16" style={{ background: "var(--p-cream)" }}>
        <div className="relative -mt-28 sm:-mt-36 max-w-6xl mx-auto px-5 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {EVENTS.map((e) => (
            <Sample key={e.key} to={startFor(e.key)} testid={`event-${e.key}`} label={e.plural} note={e.card} eventType={e.key}
              card={{ bride_name: e.key === "party" ? "Family Get-Together" : e.page.posters[0][0], groom_name: e.page.posters[0][1] || "", number: { birthday: "5", anniversary: "25" }[e.key] || "", ...(e.key === "housewarming" && { venue: "Shanti Nilaya" }) }} />
          ))}
        </div>
        <p className="mt-12 text-center text-sm">Example names and dates</p>
      </section>
      <section className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-5">
          <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>More reasons to get together</h2>
          <p className="mt-3 text-lg max-w-xl">Festivals, functions and big days. The wording is started for you, and you can change it.</p>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {IDEAS.map((i) => <Sample key={i.key} to={`${startFor("party")}&idea=${i.key}`} testid={`idea-${i.key}`} label={i.name} eventType="party" theme={i.theme} card={{ bride_name: i.name, message: i.message }} />)}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

function Maker({ event, idea }) {
  const navigate = useNavigate();
  const [card, setCard] = useState(() => {
    const saved = savedCard(event.key);
    // Start with this occasion's words, unless they are already being edited.
    return (saved.idea || "") === (idea?.key || "") ? saved : { ...saved, idea: idea?.key || "", bride_name: idea?.name || "", message: idea?.message || "" };
  });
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
        <div className="mx-auto max-w-[340px]"><FreeCard ref={picture} eventType={event.key} card={card} theme={idea?.theme} /></div>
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
  const idea = event?.key === "party" ? ideaOf(params.get("idea")) : undefined;
  usePageTitle("Make a free invitation card: ForeverWed", "Fill in the names, date and place, and download your invitation card. Free, with no account needed.");
  useEffect(() => { window.scrollTo(0, 0); }, [event?.key]);

  if (!event) return <Gallery />;
  return (
    <div className="min-h-screen bg-wed-bg font-body text-wed-ink">
      <header className="bg-white border-b border-wed-line">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          <Link to={user ? "/invitations" : "/auth"} className="text-sm text-wed-accent">{user ? "My invitations" : "Sign in"}</Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-5 py-8">
        <button data-testid="step-back" onClick={() => setParams({})} className="-ml-2 mb-3 min-h-11 px-2 flex items-center gap-1 text-sm text-wed-accent"><ChevronLeft aria-hidden="true" className="h-5 w-5" /> Choose another event</button>
        <h1 className="font-display text-3xl sm:text-4xl">Make your {idea ? idea.name : event.one} invitation</h1>
        <p className="mt-2 text-wed-muted">Fill in the details and download your card. It's free.</p>
        <Maker key={event.key + (idea?.key || "")} event={event} idea={idea} />
      </main>
    </div>
  );
}
