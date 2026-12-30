import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowRight, ChevronLeft, Download, Loader2, Search, Share2, X } from "lucide-react";
import CardDeck from "@/components/CardDeck";
import FreeCard, { CARD } from "@/components/FreeCard";
import Scene from "@/components/Scene";
import { SiteFooter, pageColors, startFor, usePageTitle } from "@/components/SiteParts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { cardPicture, missing, saveCard, savedCard } from "@/lib/card";
import { EVENTS, eventOf, namesOf } from "@/lib/events";
import { ideaOf } from "@/lib/ideas";
import { CARDS, findCards } from "@/lib/search";
import { BRAND_SCENE, themeOf } from "@/lib/themes";

const LINE = "bg-white border-wed-line";

function Gallery() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(params.get("q") || "");
  const cards = useMemo(() => findCards(text), [text]);
  const [front, setFront] = useState("");
  const at = Math.max(0, cards.findIndex((c) => c.key === front)); // a new search starts at its best match
  const top = useRef(null);

  const search = (value) => {
    setText(value);
    setFront("");
    setParams(value.trim() ? { q: value } : {}, { replace: true }); // still there after going back
  };
  const show = (key) => {
    setFront(key);
    top.current.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  // Nothing drawn for it: use what they typed as the title of a party card.
  const makeOwn = () => {
    const title = text.trim().slice(0, 60);
    saveCard("party", { ...savedCard("party"), idea: "", message: "", bride_name: title[0].toUpperCase() + title.slice(1) });
    navigate(startFor("party"));
  };

  return (
    <div className="min-h-screen bg-white font-body text-wed-ink overflow-x-clip" style={{ ...BRAND_SCENE, ...pageColors(eventOf("wedding").page.colors) }}>
      <section className="relative isolate overflow-hidden text-center text-[#fbf1dc]">
        <Scene colors={BRAND_SCENE} className="-z-10 !top-16 !-bottom-96" />
        <header style={{ background: "var(--p-night)" }}>
          <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
            <Link to="/" className="font-brand text-xl sm:text-2xl">ForeverWed</Link>
            <Link to={user ? "/invitations" : "/auth"} className="min-h-10 inline-flex items-center underline-offset-4 hover:underline">{user ? "My invitations" : "Sign in"}</Link>
          </div>
        </header>
        <div className="px-5 pt-[5.75rem] sm:pt-[6.25rem]">
          <h1 className="mx-auto max-w-3xl font-display text-[2.05rem] sm:text-5xl leading-[1.12] text-balance">What are you celebrating?</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-balance">Make a card and download it free. You don't need an account.</p>
          <form role="search" onSubmit={(e) => { e.preventDefault(); e.target.querySelector("input").blur(); if (cards.length) show(cards[at].key); }} className="relative mx-auto mt-5 max-w-lg">
            <Search aria-hidden="true" className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7d0c26]" />
            <input type="text" enterKeyHint="search" autoComplete="off" maxLength={80} data-testid="card-search" aria-label="Search for a card" placeholder="Try Diwali or shaadi" value={text} onChange={(e) => search(e.target.value)}
              className="h-14 w-full rounded-full border-2 border-[#e3bf72] bg-[#fffaf0] pl-[3.25rem] pr-14 text-lg text-[#2f0410] placeholder:text-[#7a5a55] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#e3bf72]/50" />
            {text && <button type="button" data-testid="clear-search" aria-label="Clear search" onClick={(e) => { search(""); e.currentTarget.form.querySelector("input").focus(); }} className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-[#7d0c26] hover:bg-[#f3e2c4]"><X aria-hidden="true" className="h-5 w-5" /></button>}
          </form>
          <p role="status" data-testid="search-count" className="mt-1 min-h-6 text-[#f3dfc0]">{!text.trim() || !cards.length ? "" : cards.length === 1 ? "1 card found" : `${cards.length} cards found`}</p>
        </div>
        <div ref={top} className="scroll-mt-4 pb-12">
          {cards.length ? <CardDeck cards={cards} at={at} onMove={(i) => setFront(cards[i].key)} /> : (
            <div data-testid="no-cards" className="mx-auto max-w-md px-5 py-14">
              <h2 className="font-display text-2xl [overflow-wrap:anywhere]">No card for “{text.trim()}” yet</h2>
              <p className="mt-3 text-lg">Our party card suits any occasion. You can write your own title and message on it.</p>
              <button type="button" data-testid="make-own" onClick={makeOwn} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#e3bf72] px-8 text-lg font-medium text-[#2f0410] hover:bg-[#f0d08a]">Use the party card</button>
              <button type="button" onClick={() => search("")} className="mt-4 block mx-auto min-h-11 underline underline-offset-4">See all the cards</button>
            </div>
          )}
        </div>
      </section>
      <section className="py-14" style={{ background: "var(--p-cream)" }}>
        <div className="max-w-5xl mx-auto px-5 text-center">
          <h2 className="font-display text-2xl sm:text-3xl" style={{ color: "var(--p-deep)" }}>All the occasions</h2>
          <ul className="mt-7 grid grid-cols-2 gap-2.5 text-left sm:flex sm:flex-wrap sm:justify-center sm:gap-3">
            {CARDS.map((c) => {
              const t = themeOf(c.theme || eventOf(c.eventType).theme), on = cards[at]?.key === c.key;
              return (
                <li key={c.key}>
                  <button type="button" data-testid={c.testid} aria-pressed={on} onClick={() => { if (text) search(""); show(c.key); }}
                    className={`inline-flex w-full min-h-12 items-center gap-2 sm:gap-3 rounded-full border-2 bg-white text-left pl-2 pr-2 sm:pr-5 text-[15px] sm:text-base leading-tight transition-colors ${on ? "border-[color:var(--p-button)]" : "border-[#e6d5b8] hover:border-[#c9a558]"}`}>
                    <span aria-hidden="true" className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 rounded-full border border-black/10" style={{ background: `linear-gradient(${t.scene["--s-sky"]}, ${t.scene["--s-sky2"]})` }} />{c.name}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-9 text-sm">The cards above show example names and dates.</p>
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
