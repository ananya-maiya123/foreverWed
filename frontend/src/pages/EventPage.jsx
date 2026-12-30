import { useState } from "react";
import { Link } from "react-router-dom";
import { Gift, Images, MapPin, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import Scene, { Crest, Pavilion } from "@/components/Scene";
import ThemeScene, { ThemeCrest } from "@/components/ThemeScenes";
import { HEADING, Poster, Pricing, SiteFooter, SiteHeader, Steps, pageColors, startFor, usePageTitle } from "@/components/SiteParts";
import { REPLIES, eventOf } from "@/lib/events";
import { lowestPrice, rupees } from "@/lib/plans";
import { IDEAS } from "@/lib/ideas";
import { BRAND_SCENE, getThemeVars, themeOf, themesFor } from "@/lib/themes";

const ICONS = { map: MapPin, photos: Images, music: Music, gift: Gift };
const PRICE_LINE = `A free card to download, or your own website from ${rupees(lowestPrice())}`;

function StartButton({ to, testid, light, className = "" }) {
  return (
    <Button asChild className={`rounded-full px-8 h-14 text-lg font-medium ${light ? "bg-[#e3bf72] hover:bg-white text-[#2f0410]" : "bg-[color:var(--p-button)] hover:bg-[color:var(--p-night)] text-white"} ${className}`}>
      <Link to={to} data-testid={testid}>Make a free card</Link>
    </Button>
  );
}

// The page for one kind of event. Weddings open on the palace; the others on their own scene.
export default function EventPage({ type }) {
  const event = eventOf(type);
  const page = event.page;
  const wedding = type === "wedding";
  const themes = themesFor(type);
  const own = themeOf(event.theme);
  const start = startFor(type);
  const [look, setLook] = useState(themes[0].key);
  const everyday = themes.filter((t) => !t.occasion);
  const posterNames = (key) => { const idea = IDEAS.find((i) => i.theme === key); return idea ? [idea.name] : page.posters[everyday.findIndex((t) => t.key === key)]; };
  usePageTitle(`${event.plural}: invitation websites by ForeverWed`, page.lead);

  // Scenes with a pale sky need the deep button, dark ones the gold.
  const paleSky = ["engagement", "babyshower", "naming"].includes(type);
  const scene = wedding ? {} : getThemeVars(event.theme);

  return (
    <div data-testid={`page-${type}`} className="min-h-screen bg-white text-wed-ink font-body overflow-x-clip" style={{ ...BRAND_SCENE, ...pageColors(page.colors) }}>
      {wedding ? (
        <section className="relative isolate min-h-[max(100svh,840px)] lg:min-h-[max(100svh,700px)] flex flex-col text-[#fbf1dc]">
          <Scene colors={BRAND_SCENE} className="-z-10 !top-16">
            <Pavilion className="absolute bottom-[-1%] left-1/2 -translate-x-1/2 h-[41%] lg:h-[84%] lg:left-auto lg:right-[3%] lg:translate-x-0" />
          </Scene>
          <SiteHeader start={start} eventPage />
          <div className="relative w-full max-w-7xl mx-auto px-5 sm:px-8 pt-32 lg:pt-[21vh]">
            <div className="max-w-xl">
              <h1 className="font-display text-[2.05rem] sm:text-5xl lg:text-[3.5rem] leading-[1.12] text-balance">{page.title}</h1>
              <p className="mt-5 text-lg max-w-md">{page.lead}</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <StartButton to={start} testid="hero-cta-btn" light />
                <span>{PRICE_LINE}</span>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="relative isolate min-h-[max(100svh,760px)] flex flex-col" style={{ ...scene, color: "var(--s-text)" }}>
          <div className="absolute inset-x-0 bottom-0 top-16 -z-10"><ThemeScene theme={event.theme} /></div>
          <SiteHeader start={start} eventPage />
          <div className="relative flex-1 flex flex-col items-center justify-center text-center px-6 pt-32 pb-[36vh] lg:pb-[34vh]">
            <h1 className="max-w-3xl font-brand text-[calc(clamp(1.9rem,5.4vw,3.6rem)*min(var(--name-scale),1.25))] leading-[1.12] text-balance">{page.title}</h1>
            <p className="mt-5 text-lg max-w-lg text-balance">{page.lead}</p>
            <StartButton to={start} testid="hero-cta-btn" light={!paleSky} className="mt-7" />
            <span className="mt-3">{PRICE_LINE}</span>
          </div>
        </section>
      )}

      {/* Looks */}
      <section className="py-20 md:py-28" style={{ background: "var(--p-cream)" }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>{page.looks[0]}</h2>
          <p className="mt-3 text-lg max-w-xl">{page.looks[1]}</p>
        </div>
        <div className={`mt-12 max-w-7xl mx-auto flex lg:grid gap-5 overflow-x-auto snap-x px-5 sm:px-8 pb-4 ${themes.length > 6 ? "lg:grid-cols-4" : themes.length === 6 ? "lg:grid-cols-6" : "lg:grid-cols-5"}`}>
          {themes.map((t) => (
            <figure key={t.key} className="w-60 lg:w-auto shrink-0 snap-center">
              <Poster theme={t} names={posterNames(t.key)} top={page.posterTop} />
              <figcaption className="mt-4 text-center text-lg font-medium" style={{ color: "var(--p-deep)" }}>{t.name}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-center text-sm">Example names and dates</p>
      </section>

      {/* What is inside */}
      <section className="text-[#fbf1dc] py-20 md:py-28" style={{ background: "var(--p-band)" }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className={`${HEADING} max-w-2xl`}>{page.band}</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl bg-[#fdfbf7] text-[#2f0410] p-7 sm:p-9">
              <h3 className="font-display text-2xl">{page.list[0]}</h3>
              <p className="mt-2">{page.list[1]}</p>
              <ul className="mt-6">
                {page.list[2].map(([name, time, note]) => (
                  <li key={name} className="flex items-center gap-4 border-t border-[#d9c19a] py-3.5">
                    <span aria-hidden="true" className="h-3 w-3 shrink-0 rotate-45 bg-[#a97a2f]" />
                    <span className="flex-1"><strong className="block text-lg font-medium">{name}</strong><span className="text-sm">{note}</span></span>
                    <span className="text-right text-sm sm:text-base">{time}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl text-white p-7 sm:p-9" style={{ background: "var(--p-card)" }}>
              <h3 className="font-display text-2xl">A headcount you can trust</h3>
              <p className="mt-2">Guests reply in seconds. You see the total.</p>
              <p className="mt-6 flex items-end gap-4"><span className="font-display text-8xl leading-[0.8] text-[#ffe3a0]">8</span><span className="text-lg">guests coming,<br />from 4 replies</span></p>
              <ul className="mt-7">
                {REPLIES.map(([name, reply]) => (
                  <li key={name} className="flex justify-between gap-4 border-t border-white/25 py-3"><span>{name}</span><span className="text-[#fff0cf]">{reply}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 text-sm">Example events and replies</p>
          <ul className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-3">
            {page.extras.map(([icon, t, d]) => {
              const Icon = ICONS[icon];
              return <li key={t} className="flex gap-4"><Icon aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0" /><span><strong className="block text-xl font-medium">{t}</strong>{d}</span></li>;
            })}
          </ul>
        </div>
      </section>

      {/* How it works, with a look to try */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid gap-14 lg:grid-cols-[1.1fr_1fr] items-center">
          <div>
            <h2 className={HEADING} style={{ color: "var(--p-deep)" }}>From first idea to family group chat</h2>
            <Steps first={page.begin} />
          </div>
          <div className="flex items-center justify-center gap-6 sm:gap-10">
            <div className="w-56 sm:w-72 rounded-[2.6rem] bg-[#a97a2f] p-2.5 shadow-2xl"><Poster theme={themeOf(look)} names={posterNames(look)} top={page.posterTop} className="shadow-none !rounded-[2.1rem]" /></div>
            <div role="group" aria-label="Try a look" className={themes.length > 6 ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
              {themes.map((t) => (
                <button key={t.key} type="button" aria-label={t.name} aria-pressed={look === t.key} data-testid={`look-${t.key}`} onClick={() => setLook(t.key)}
                  className={`h-12 w-12 rounded-full border-4 border-white transition-shadow ${look === t.key ? "ring-[3px] ring-[color:var(--p-button)]" : "ring-1 ring-black/15"}`}
                  style={{ background: `linear-gradient(${t.scene["--s-sky"]}, ${t.scene["--s-sky2"]} 55%, ${t.scene["--s-sky3"]})` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Pricing eventType={type} />

      {/* Closing */}
      <footer className={`relative isolate text-center ${wedding ? "text-[#fbf1dc]" : ""}`} style={wedding ? undefined : { ...scene, color: "var(--s-text)" }}>
        {wedding ? <Scene colors={BRAND_SCENE} className="-z-10" /> : <ThemeScene theme={own.key} className="-z-10" />}
        <div className="px-5 pt-52 pb-80">
          {wedding ? <Crest className="mx-auto mb-5" /> : <ThemeCrest theme={own.key} className="mx-auto mb-5" />}
          <h2 className="mx-auto max-w-2xl font-display text-3xl sm:text-5xl leading-[1.15] text-balance">{page.closing}</h2>
          <StartButton to={start} testid="pricing-cta-btn" light={!paleSky} className="mt-8" />
        </div>
      </footer>
      <SiteFooter />
    </div>
  );
}
