import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Calendar, Image, MapPin, Users, Music, Gift, ClipboardList, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { PLANS, rupees } from "@/lib/plans";

const features = [
  { icon: Calendar, title: "Live Countdown Hero", desc: "A breathtaking hero with your names, date, and a ticking countdown to the big day." },
  { icon: Heart, title: "Your Love Story", desc: "A chronological timeline of the moments that brought you together." },
  { icon: Image, title: "Photo Gallery", desc: "An elegant lightbox gallery to relive your favourite memories." },
  { icon: ClipboardList, title: "Smart RSVP", desc: "Collect guest confirmations and headcounts, all in one dashboard." },
  { icon: MapPin, title: "Venue & Maps", desc: "Embedded Google Maps with one-tap directions for every guest." },
  { icon: Users, title: "Events & Family", desc: "Mehendi, Haldi, Wedding, Reception — plus both families honoured." },
  { icon: Gift, title: "Gifts & UPI", desc: "Share a UPI QR and registry link with a heartfelt note." },
  { icon: Music, title: "Background Music", desc: "Set the mood with a gentle soundtrack guests can play." },
];

const fade = {
  hidden: { opacity: 0, y: 28 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.08 } }),
};

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-wed-bg text-wed-ink font-body">
      {/* Nav */}
      <header className="fixed top-0 inset-x-0 z-40 backdrop-blur-xl bg-white/70 border-b border-white/40">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-accent text-xl tracking-wide">Forever<span className="text-wed-accent">Wed</span></div>
          <Button
            data-testid="nav-cta-btn"
            onClick={() => navigate(user ? "/dashboard" : "/auth?mode=signup")}
            className="rounded-full bg-wed-ink hover:bg-wed-accent text-white px-6"
          >
            {user ? "My Dashboard" : "Get Started"}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1764499892443-90404cde4cdc?crop=entropy&cs=srgb&fm=jpg&q=85&w=1900"
            alt="wedding"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-wed-bg via-wed-bg/85 to-wed-bg/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-wed-bg/60 to-transparent" />
        </div>
        <div className="relative max-w-6xl mx-auto px-6 w-full pt-24">
          <motion.div initial="hidden" animate="show" variants={fade} className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-wed-accent">
              <Sparkles className="h-4 w-4" /> Digital Wedding Invitations
            </span>
            <h1 className="mt-6 font-display font-light leading-[0.95] text-5xl sm:text-6xl lg:text-7xl tracking-tight">
              Your forever, <span className="font-accent italic text-wed-accent">beautifully</span> shared.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-wed-muted max-w-lg">
              Craft a stunning, fully personalised wedding website in minutes — countdown, story, gallery, RSVP and more. One link to share with everyone you love.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button
                data-testid="hero-cta-btn"
                onClick={() => navigate(user ? "/dashboard" : "/auth?mode=signup")}
                className="rounded-full bg-wed-accent hover:bg-wed-ink text-white px-8 h-12 text-base"
              >
                Design Yours for Free
              </Button>
              <span className="text-sm text-wed-muted">Free plan, or from ₹799 once</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fade} className="max-w-2xl">
            <h2 className="font-display text-4xl sm:text-5xl font-light">Everything your guests need, <span className="font-accent italic">nothing</span> they don't.</h2>
            <p className="mt-4 text-wed-muted">Thirteen thoughtfully designed sections, managed from one elegant dashboard.</p>
          </motion.div>
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                custom={i}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                variants={fade}
                className="bg-white border border-wed-line rounded-2xl p-6 hover:shadow-md transition-all duration-300"
              >
                <div className="h-11 w-11 rounded-xl bg-wed-sage flex items-center justify-center text-wed-accent">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-2xl">{f.title}</h3>
                <p className="mt-2 text-sm text-wed-muted leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 md:py-28 bg-wed-surface">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-4xl sm:text-5xl font-light">Pay once, for your celebration</h2>
          <p className="mt-4 text-wed-muted max-w-xl">No subscription. Design and preview for free, then choose a plan when you publish. Upgrade later and pay only the difference.</p>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.key} data-testid={`price-${p.key}`} className="flex flex-col bg-white border border-wed-line rounded-2xl p-8">
                <h3 className="font-display text-3xl">{p.name}</h3>
                <p className="mt-1 text-sm text-wed-muted">{p.blurb}</p>
                <p className="mt-6 font-display text-5xl">{rupees(p.price)}</p>
                <ul className="mt-7 mb-8 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-wed-accent" /> {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Button
            data-testid="pricing-cta-btn"
            onClick={() => navigate(user ? "/dashboard" : "/auth?mode=signup")}
            className="mt-10 rounded-full bg-wed-accent hover:bg-wed-ink text-white px-8 h-12 text-base"
          >
            Start Designing Free
          </Button>
        </div>
      </section>

      <footer className="py-10 text-center text-sm text-wed-muted">
        <div className="font-accent text-lg text-wed-ink">Forever<span className="text-wed-accent">Wed</span></div>
        <p className="mt-2">Made with love for your big day.</p>
      </footer>
    </div>
  );
}
