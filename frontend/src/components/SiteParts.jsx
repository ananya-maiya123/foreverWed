// Pieces shared by the home page and the page for each event.
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeScene from "@/components/ThemeScenes";
import { EVENTS } from "@/lib/events";
import { plansFor, rupees } from "@/lib/plans";
import { useAuth } from "@/context/AuthContext";

export const HEADING = "font-display text-3xl sm:text-[2.6rem] leading-[1.15] text-balance";

export function usePageTitle(title, description) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}

// Starting from an event's page carries that event into the editor.
export function useStart(eventType) {
  const { user } = useAuth();
  const query = eventType ? `event=${eventType}` : "";
  return user ? `/dashboard${query && `?${query}`}` : `/auth?mode=signup${query && `&${query}`}`;
}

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
            <Link to={start} data-testid="nav-cta-btn">{user ? "My dashboard" : "Get started"}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export function Poster({ theme, names, top, date = "Sunday, 14 February", className = "" }) {
  return (
    <div className={`relative isolate aspect-[9/16] overflow-hidden rounded-[1.75rem] shadow-xl ${className}`} style={{ ...theme.vars, color: theme.scene["--s-text"] }}>
      <ThemeScene theme={theme.key} colors={theme.scene} frame />
      <div className={`absolute inset-x-0 px-5 text-center ${names.length > 1 ? "top-[21%]" : "top-[26%]"}`}>
        <p className="text-[13px]">{top[0]}<br />{top[1]}</p>
        <p className="mt-3 font-brand text-[calc(1.7rem*var(--name-scale))] leading-[1.1] text-balance">
          {names[0]}{names[1] && <><br /><span className="text-xl">&amp;</span><br />{names[1]}</>}
        </p>
        <p className="mt-3 text-sm">{date}</p>
      </div>
    </div>
  );
}

export function Pricing({ eventType }) {
  return (
    <section id="pricing" className="py-20 md:py-28" style={{ background: "var(--p-cream)" }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>Pay once, for your celebration</h2>
        <p className="mt-3 text-lg max-w-xl">There is no subscription. Choose a plan when you publish, and if you upgrade later you pay only the difference.</p>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plansFor(eventType).map((p) => {
            const deep = p.key === "premium";
            return (
              <div key={p.key} data-testid={`price-${p.key}`} className={`rounded-3xl p-8 ${deep ? "text-white" : "bg-white"}`} style={deep ? { background: "var(--p-band)" } : undefined}>
                <h3 className="font-display text-2xl">{p.name}</h3>
                <p className="mt-1">{p.blurb}</p>
                <p className="mt-6 font-display text-6xl" style={{ color: deep ? "#e3bf72" : "var(--p-button)", "--font-heading": "initial", "--name-weight": 600 }}>{rupees(p.price)}</p>
                <ul className="mt-7 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3"><Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" style={{ color: deep ? "#e3bf72" : "var(--p-button)" }} /> {f}</li>
                  ))}
                </ul>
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
  const steps = [["Add your details", first], ["See it as your guests will", "Preview it on your phone and change anything you want. This part is free."], ["Send one link", "Share it on WhatsApp, and replies arrive in your dashboard."]];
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
