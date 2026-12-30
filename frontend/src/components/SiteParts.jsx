// Pieces shared by the home page and the page for each event.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeScene from "@/components/ThemeScenes";
import { EVENTS } from "@/lib/events";
import PlanPrice, { OfferNote } from "@/components/PlanPrice";
import { offerNow, plansFor } from "@/lib/plans";
import { useAuth } from "@/context/AuthContext";

export const HEADING = "font-display text-3xl sm:text-[2.6rem] leading-[1.15] text-balance";

export function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}

// Everything starts with the free card. An event's page carries that event into it.
export const startFor = (eventType) => (eventType ? `/create?event=${eventType}` : "/create");

export function SiteHeader({ start, eventPage }) {
  const { user } = useAuth();
  return (
    <header className="relative z-10 text-[#fbf1dc]" style={{ background: "var(--p-night)" }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="font-brand text-xl sm:text-2xl" style={{ "--font-name": "initial", "--name-weight": 700 }}>ForeverWed</Link>
        <div className="flex items-center gap-4 sm:gap-7">
          {eventPage && <Link to="/" data-testid="all-events" className="min-h-10 inline-flex items-center text-sm sm:text-base underline-offset-4 hover:underline">All events</Link>}
          {!eventPage && !user && <Link to="/auth" data-testid="nav-signin" className="min-h-10 inline-flex items-center text-sm sm:text-base underline-offset-4 hover:underline">Sign in</Link>}
          <Button asChild className="rounded-full bg-white hover:bg-[#e3bf72] text-[#2f0410] px-5 sm:px-6 h-10">
            <Link to={user ? "/dashboard" : start} data-testid="nav-cta-btn">{user ? "My dashboard" : "Make a card"}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function Poster({ theme, names, top, date = "Sunday, 14 February", className = "" }) {
  return (
    <div className={`relative isolate [container-type:inline-size] aspect-[9/16] overflow-hidden rounded-[1.75rem] shadow-xl ${className}`} style={{ ...theme.vars, color: theme.scene["--s-text"] }}>
      <ThemeScene theme={theme.key} colors={theme.scene} frame />
      <div className={`absolute inset-x-0 px-[8cqw] text-center ${names.length > 1 ? "top-[17%]" : "top-[26%]"}`}>
        <p className="text-[5.6cqw] leading-normal">{top[0]}<br />{top[1]}</p>
        <p className="mt-[3cqw] font-brand leading-[1.1] text-balance" style={{ fontSize: `calc(${names.length > 1 ? 10.4 : 9}cqw * var(--name-scale))` }}>
          {names[0]}{names[1] && <><br /><span className="text-[7.5cqw]">&amp;</span><br />{names[1]}</>}
        </p>
        <p className="mt-[4cqw] text-[6cqw] leading-normal">{date}</p>
      </div>
    </div>
  );
}

export function Pricing({ eventType }) {
  return (
    <section id="pricing" className="py-20 md:py-28" style={{ background: "var(--p-cream)" }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>Pay once, for your celebration</h2>
        <p className="mt-3 text-lg max-w-xl">Make a card for free, or turn it into your own website. There is no subscription, and if you upgrade later you pay only the difference.</p>
        <OfferNote offer={offerNow()} className="mt-4 text-lg" />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plansFor(eventType).map((p) => {
            const deep = p.key === "premium";
            return (
              <div key={p.key} data-testid={`price-${p.key}`} className={`flex flex-col rounded-3xl p-8 ${deep ? "text-white" : "bg-white"}`} style={deep ? { background: "var(--p-band)" } : undefined}>
                <h3 className="flex flex-wrap items-center justify-between gap-2 font-display text-2xl">{p.name}{p.best && <span className="rounded-full border border-[#e3bf72] px-3 py-1 font-body text-sm text-[#f0d08a]">Best value</span>}</h3>
                <p className="mt-1">{p.blurb}</p>
                <div className="mt-6" style={{ color: deep ? "#e3bf72" : "var(--p-button)", "--font-heading": "initial", "--name-weight": 600 }}><PlanPrice plan={p} size="text-6xl" dark={deep} /></div>
                {p.note && <p className="mt-2">{p.note}</p>}
                <ul className="mt-7 mb-8 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" style={{ color: deep ? "#e3bf72" : "var(--p-button)" }} /> {f}</li>
                  ))}
                </ul>
                <Button asChild className={`mt-auto h-12 rounded-full ${deep ? "bg-[#e3bf72] hover:bg-white text-[#2f0410]" : "bg-[color:var(--p-button)] hover:bg-[color:var(--p-night)] text-white"}`}>
                  <Link to={p.price && eventType ? `/plans?event=${eventType}` : startFor(eventType)} data-testid={`start-${p.key}`}>{p.price ? `Start with ${p.name}` : "Make a free card"}</Link>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <div className="px-5 py-8 text-[#fbf1dc]" style={{ background: "var(--p-night)" }}>
      <nav aria-label="Events" className="mx-auto flex max-w-4xl flex-wrap justify-center gap-x-6">
        {EVENTS.map((e) => <Link key={e.key} to={e.path} className="inline-flex min-h-10 items-center underline-offset-4 hover:underline">{e.plural}</Link>)}
      </nav>
      <p className="mt-3 text-center text-sm">ForeverWed. Invitations, shared with one link.</p>
    </div>
  );
}

export const pageColors = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [`--p-${k}`, v]));

export function Steps({ first }) {
  const steps = [["Add your details", first], ["Download it free, or customise it", "The card is yours to keep. For photos, maps, music and RSVPs, choose a plan and make it a website."], ["Send one link", "Share it on WhatsApp, and with a website, replies arrive in your dashboard."]];
  return (
    <ol className="mt-9 space-y-7">
      {steps.map(([t, d], i) => (
        <li key={t} className="flex gap-5">
          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-white font-display text-2xl" style={{ background: "var(--p-button)" }}>{i + 1}</span>
          <span><strong className="block text-xl font-medium">{t}</strong><span className="block mt-1 max-w-md text-wed-muted">{d}</span></span>
        </li>
      ))}
    </ol>
  );
}
