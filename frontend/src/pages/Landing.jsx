import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Images, MapPin, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import Scene, { Flower, Mandap } from "@/components/Scene";
import { useAuth } from "@/context/AuthContext";
import { PLANS, rupees } from "@/lib/plans";
import { BRAND_SCENE, THEMES } from "@/lib/themes";

// Made-up examples, shown to explain the product.
const COUPLES = { romance: ["Meera", "Arjun"], emerald: ["Zoya", "Kabir"], midnight: ["Tara", "Dev"], coastal: ["Anna", "Rohan"], blush: ["Priya", "Sam"] };
const FUNCTIONS = [["Mehendi", "Friday, 4 pm", "Greens and yellows"], ["Haldi", "Saturday, 10 am", "Clothes you can stain"], ["Wedding", "Sunday, 7 am", "Silks and traditional"], ["Reception", "Sunday, 7 pm", "Dress to dance"]];
const REPLIES = [["The Rao family", "4 coming"], ["Nisha", "2 coming"], ["Uncle Prakash", "Can't make it"], ["Leela and Tom", "2 coming"]];
const STEPS = [["Add your details", "Names, date and venue are enough to begin. Add your story and photos whenever you like."], ["See it as your guests will", "Preview it on your phone and change anything you want. This part is free."], ["Send one link", "Share it on WhatsApp, and replies arrive in your dashboard."]];

function Poster({ theme, className = "" }) {
  const [a, b] = COUPLES[theme.key];
  return (
    <div className={`relative isolate aspect-[9/16] overflow-hidden rounded-[1.75rem] text-white shadow-xl ${className}`}>
      <Scene colors={theme.scene} />
      <div className="absolute inset-x-0 top-[27%] px-3 text-center">
        <p className="text-sm">Together with their families</p>
        <p className="mt-2 font-brand text-4xl leading-none">{a}<br /><span className="text-2xl">&amp;</span><br />{b}</p>
        <p className="mt-3 text-sm">Sunday, 14 February</p>
      </div>
    </div>
  );
}

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [look, setLook] = useState("emerald");
  const start = () => navigate(user ? "/dashboard" : "/auth?mode=signup");
  const theme = THEMES.find((t) => t.key === look);

  return (
    <div className="min-h-screen bg-white text-wed-ink font-body overflow-x-clip" style={BRAND_SCENE}>
      {/* Hero */}
      <section className="relative isolate min-h-[max(100svh,840px)] lg:min-h-[max(100svh,700px)] flex flex-col text-white">
        <Scene colors={BRAND_SCENE} className="-z-10 !top-16">
          <Mandap className="absolute bottom-[-1%] left-1/2 -translate-x-1/2 h-[41%] lg:h-[84%] lg:left-auto lg:right-[3%] lg:translate-x-0" />
        </Scene>
        <header className="bg-[#430a2a]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
            <span className="font-brand text-2xl">ForeverWed</span>
            <Button data-testid="nav-cta-btn" onClick={start} className="rounded-full bg-white hover:bg-[#ffd069] text-[#5c0f38] px-6 h-10">
              {user ? "My dashboard" : "Get started"}
            </Button>
          </div>
        </header>
        <div className="relative w-full max-w-7xl mx-auto px-5 sm:px-8 pt-32 lg:pt-[21vh]">
          <div className="max-w-xl">
            <h1 className="font-brand text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] text-balance">Your wedding invitation, in one lovely link</h1>
            <p className="mt-5 text-lg max-w-md">Functions, photos, directions and RSVPs, on a page your guests will love opening.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button data-testid="hero-cta-btn" onClick={start} className="rounded-full bg-[#ffc12e] hover:bg-white text-[#430a2a] px-8 h-14 text-lg font-medium">
                Design yours free
              </Button>
              <span>Publish free, or from {rupees(799)} once</span>
            </div>
          </div>
        </div>
      </section>

      {/* Looks */}
      <section className="bg-[#ffdbe3] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-brand text-4xl sm:text-5xl text-[#5c0f38] text-balance">Five looks, each with its own mood</h2>
          <p className="mt-3 text-lg max-w-xl">Start with the drawn scene or use your own photo behind your names. You can switch looks at any time.</p>
        </div>
        <div className="mt-12 max-w-7xl mx-auto flex lg:grid lg:grid-cols-5 gap-5 overflow-x-auto snap-x px-5 sm:px-8 pb-4">
          {THEMES.map((t) => (
            <figure key={t.key} className="w-60 lg:w-auto shrink-0 snap-center">
              <Poster theme={t} />
              <figcaption className="mt-4 text-center text-lg font-medium text-[#5c0f38]">{t.name}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-center text-sm">Example names and dates</p>
      </section>

      {/* What is inside */}
      <section className="bg-[#ffc12e] text-[#430a2a] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-brand text-4xl sm:text-5xl max-w-2xl text-balance">Fewer “what time?” calls. More celebrating.</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-7 sm:p-9">
              <h3 className="font-brand text-3xl">Every function in its place</h3>
              <p className="mt-2">The time, venue and dress code for each one.</p>
              <ul className="mt-6">
                {FUNCTIONS.map(([name, time, wear], i) => (
                  <li key={name} className="flex items-center gap-4 border-t border-[#ffc12e] py-3.5">
                    <svg aria-hidden="true" viewBox="-11 -11 22 22" className="h-9 w-9 shrink-0"><Flower tone={i % 2 ? "b" : "a"} /></svg>
                    <span className="flex-1"><strong className="block text-lg font-medium">{name}</strong><span className="text-sm">{wear}</span></span>
                    <span className="text-right text-sm sm:text-base">{time}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-[#5c0f38] text-white p-7 sm:p-9">
              <h3 className="font-brand text-3xl">A headcount you can trust</h3>
              <p className="mt-2">Guests reply in seconds. You see the total.</p>
              <p className="mt-6 flex items-end gap-4"><span className="font-brand text-8xl leading-[0.8] text-[#ffc12e]">8</span><span className="text-lg">guests coming,<br />from 4 replies</span></p>
              <ul className="mt-7">
                {REPLIES.map(([name, reply]) => (
                  <li key={name} className="flex justify-between gap-4 border-t border-white/25 py-3"><span>{name}</span><span className="text-[#ffdbe3]">{reply}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 text-sm">Example events and replies</p>
          <ul className="mt-10 grid gap-x-10 gap-y-7 sm:grid-cols-3">
            {[[MapPin, "One tap to the venue", "A map and directions, right on the page."], [Images, "Your story, in photos", "How you met, and the pictures you love most."], [Music, "Your song, playing softly", "Guests can turn it on, and off again."]].map(([Icon, t, d]) => (
              <li key={t} className="flex gap-4"><Icon aria-hidden="true" className="mt-0.5 h-7 w-7 shrink-0" /><span><strong className="block text-xl font-medium">{t}</strong>{d}</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works, with a look to try */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid gap-14 lg:grid-cols-[1.1fr_1fr] items-center">
          <div>
            <h2 className="font-brand text-4xl sm:text-5xl text-[#5c0f38] text-balance">From first idea to family group chat</h2>
            <ol className="mt-9 space-y-7">
              {STEPS.map(([t, d], i) => (
                <li key={t} className="flex gap-5">
                  <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#b3204f] text-white font-brand text-2xl">{i + 1}</span>
                  <span><strong className="block text-xl font-medium">{t}</strong><span className="block mt-1 max-w-md text-wed-muted">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex items-center justify-center gap-6 sm:gap-10">
            <div className="w-56 sm:w-72 rounded-[2.6rem] bg-[#2b0a1d] p-2.5 shadow-2xl"><Poster theme={theme} className="shadow-none !rounded-[2.1rem]" /></div>
            <div role="group" aria-label="Try a look" className="flex flex-col gap-3">
              {THEMES.map((t) => (
                <button key={t.key} type="button" aria-label={t.name} aria-pressed={look === t.key} data-testid={`look-${t.key}`} onClick={() => setLook(t.key)}
                  className={`h-12 w-12 rounded-full border-4 border-white transition-shadow ${look === t.key ? "ring-[3px] ring-[#b3204f]" : "ring-1 ring-black/15"}`}
                  style={{ background: `linear-gradient(${t.scene["--s-sky"]}, ${t.scene["--s-sky2"]} 55%, ${t.scene["--s-sky3"]})` }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-[#ffdbe3] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <h2 className="font-brand text-4xl sm:text-5xl text-[#5c0f38]">Pay once, for your celebration</h2>
          <p className="mt-3 text-lg max-w-xl">There is no subscription. Choose a plan when you publish, and if you upgrade later you pay only the difference.</p>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {PLANS.map((p) => {
              const deep = p.key === "premium";
              return (
                <div key={p.key} data-testid={`price-${p.key}`} className={`rounded-3xl p-8 ${deep ? "bg-[#5c0f38] text-white" : "bg-white"}`}>
                  <h3 className="font-brand text-3xl">{p.name}</h3>
                  <p className="mt-1">{p.blurb}</p>
                  <p className={`mt-6 font-brand text-6xl ${deep ? "text-[#ffc12e]" : "text-[#b3204f]"}`}>{rupees(p.price)}</p>
                  <ul className="mt-7 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3"><Check aria-hidden="true" className={`mt-1 h-4 w-4 shrink-0 ${deep ? "text-[#ffc12e]" : "text-[#b3204f]"}`} /> {f}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing */}
      <footer className="relative isolate text-white text-center">
        <Scene colors={BRAND_SCENE} className="-z-10" />
        <div className="px-5 pt-52 pb-80">
          <h2 className="mx-auto max-w-2xl font-brand text-4xl sm:text-6xl leading-[1.05] text-balance">Your guests are waiting for this one</h2>
          <Button data-testid="pricing-cta-btn" onClick={start} className="mt-8 rounded-full bg-[#ffc12e] hover:bg-white text-[#430a2a] px-8 h-14 text-lg font-medium">
            Design yours free
          </Button>
        </div>
        <div className="bg-[#430a2a] py-6 text-sm">ForeverWed. Wedding invitations, shared with one link.</div>
      </footer>
    </div>
  );
}
