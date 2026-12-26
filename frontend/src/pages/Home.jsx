import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Scene, { Crest, Pavilion } from "@/components/Scene";
import ThemeScene from "@/components/ThemeScenes";
import { HEADING, Pricing, SiteFooter, SiteHeader, Steps, pageColors, usePageTitle, useStart } from "@/components/SiteParts";
import { EVENTS, eventOf } from "@/lib/events";
import { BRAND_SCENE, themeOf } from "@/lib/themes";

const LEAD = "Weddings, birthdays, housewarmings and more. Make a page for your event, send one link and see who's coming.";

function EventCard({ event }) {
  const theme = themeOf(event.theme);
  return (
    <Link to={event.path} data-testid={`event-${event.key}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-md outline-offset-4 transition-shadow hover:shadow-xl">
      <div className="relative h-60 overflow-hidden" style={{ ...theme.vars, color: theme.scene["--s-text"] }}>
        <ThemeScene theme={theme.key} colors={theme.scene} />
        <p aria-hidden="true" className="absolute inset-x-6 top-[27%] text-center font-brand text-[calc(1.35rem*var(--name-scale))] leading-[1.1] text-balance">{event.page.posters[0].join(" & ")}</p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl" style={{ color: event.page.colors.deep }}>{event.plural}</h3>
        <p className="mt-2 mb-4 text-wed-muted">{event.card}</p>
        <span className="mt-auto inline-flex items-center gap-2 font-medium" style={{ color: event.page.colors.button }}>See {event.plural.toLowerCase()} <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
}

export default function Home() {
  const start = useStart();
  const toEvents = () => document.getElementById("events")?.scrollIntoView();
  usePageTitle("ForeverWed: invitation websites for every celebration", LEAD);

  return (
    <div data-testid="home" className="min-h-screen bg-white text-wed-ink font-body overflow-x-clip" style={{ ...BRAND_SCENE, ...pageColors(eventOf("wedding").page.colors) }}>
      <section className="relative isolate min-h-[max(92svh,820px)] lg:min-h-[max(88svh,680px)] flex flex-col text-[#fbf1dc]">
        <Scene colors={BRAND_SCENE} className="-z-10 !top-16">
          <Pavilion className="absolute bottom-[-1%] left-1/2 -translate-x-1/2 h-[41%] lg:h-[84%] lg:left-auto lg:right-[3%] lg:translate-x-0" />
        </Scene>
        <SiteHeader start={start} />
        <div className="relative w-full max-w-7xl mx-auto px-5 sm:px-8 pt-32 lg:pt-[21vh]">
          <div className="max-w-xl">
            <h1 className="font-display text-[2.05rem] sm:text-5xl lg:text-[3.5rem] leading-[1.12] text-balance">A lovely invitation for every celebration</h1>
            <p className="mt-5 text-lg max-w-md">{LEAD}</p>
            <Button data-testid="hero-cta-btn" onClick={toEvents} className="mt-7 rounded-full bg-[#e3bf72] hover:bg-white text-[#2f0410] px-8 h-14 text-lg font-medium">Choose your event</Button>
          </div>
        </div>
      </section>

      <section id="events" className="scroll-mt-4 py-20 md:py-28" style={{ background: "var(--p-cream)" }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>What are you celebrating?</h2>
          <p className="mt-3 text-lg max-w-xl">Each event has its own design, its own wording and a page that asks only what it needs to.</p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EVENTS.map((e) => <EventCard key={e.key} event={e} />)}
          </div>
          <p className="mt-6 text-center text-sm">Example names</p>
        </div>
      </section>

      <section className="bg-white py-20 md:py-28">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>From first idea to family group chat</h2>
          <Steps first="A name, a date and a place are enough to begin. Add photos and stories whenever you like." />
        </div>
      </section>

      <Pricing />

      <footer className="relative isolate text-[#fbf1dc] text-center">
        <Scene colors={BRAND_SCENE} className="-z-10" />
        <div className="px-5 pt-52 pb-80">
          <Crest className="mx-auto mb-5" />
          <h2 className="mx-auto max-w-2xl font-display text-3xl sm:text-5xl leading-[1.15] text-balance">Something to celebrate? Start here</h2>
          <Button data-testid="pricing-cta-btn" onClick={toEvents} className="mt-8 rounded-full bg-[#e3bf72] hover:bg-white text-[#2f0410] px-8 h-14 text-lg font-medium">Choose your event</Button>
        </div>
      </footer>
      <SiteFooter />
    </div>
  );
}
