import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LogOut, Plus, Trash2, Upload, Copy, ExternalLink, Eye, Users, Heart,
  CheckCircle2, Loader2, Lock, Sparkles, ImagePlus, Music as MusicIcon,
} from "lucide-react";
import { api, uploadFile, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { THEMES } from "@/lib/themes";
import DeleteAccount from "@/components/DeleteAccount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const SECTIONS = [
  {
    key: "hero", label: "Hero", type: "object",
    fields: [
      { key: "bride_name", label: "Bride Name", type: "text" },
      { key: "groom_name", label: "Groom Name", type: "text" },
      { key: "wedding_date", label: "Wedding Date & Time", type: "datetime" },
      { key: "welcome_message", label: "Welcome Message", type: "textarea" },
      { key: "background_type", label: "Background Type", type: "select", options: ["image", "video"] },
      { key: "background_image_url", label: "Background (image/video URL or upload)", type: "image" },
    ],
  },
  {
    key: "story", label: "Our Story", type: "array", addLabel: "Add Moment",
    item: [
      { key: "date", label: "Date / Year", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
      { key: "image", label: "Photo", type: "image" },
    ],
  },
  { key: "gallery", label: "Photo Gallery", type: "gallery" },
  {
    key: "events", label: "Wedding Events", type: "array", addLabel: "Add Event",
    item: [
      { key: "name", label: "Event Name (e.g. Mehendi)", type: "text" },
      { key: "date", label: "Date", type: "date" },
      { key: "time", label: "Time", type: "text" },
      { key: "venue", label: "Venue Name", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "venue", label: "Venue", type: "object",
    fields: [
      { key: "name", label: "Venue Name", type: "text" },
      { key: "address", label: "Full Address", type: "textarea" },
      { key: "map_embed_url", label: "Google Maps Embed URL (optional)", type: "text" },
      { key: "map_link", label: "Google Maps Link (optional)", type: "text" },
    ],
  },
  {
    key: "family", label: "Family", type: "object",
    fields: [
      { key: "bride_title", label: "Bride's Family Title", type: "text" },
      { key: "bride_description", label: "Bride's Family Details", type: "textarea" },
      { key: "groom_title", label: "Groom's Family Title", type: "text" },
      { key: "groom_description", label: "Groom's Family Details", type: "textarea" },
    ],
  },
  {
    key: "schedule", label: "Schedule", type: "array", addLabel: "Add Schedule Item",
    item: [
      { key: "time", label: "Time", type: "text" },
      { key: "title", label: "Title", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "dress_code", label: "Dress Code", type: "array", addLabel: "Add Dress Code",
    item: [
      { key: "event_name", label: "Event Name", type: "text" },
      { key: "description", label: "Dress Code Description", type: "textarea" },
    ],
  },
  {
    key: "accommodation", label: "Accommodation", type: "array", addLabel: "Add Hotel",
    item: [
      { key: "hotel_name", label: "Hotel Name", type: "text" },
      { key: "address", label: "Address", type: "textarea" },
      { key: "contact", label: "Contact Number", type: "text" },
      { key: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "gifts", label: "Gifts", type: "object",
    fields: [
      { key: "message", label: "Message", type: "textarea" },
      { key: "upi_qr_url", label: "UPI QR Code", type: "image" },
      { key: "registry_link", label: "Gift Registry Link", type: "text" },
    ],
  },
  {
    key: "music", label: "Music", type: "object",
    fields: [
      { key: "enabled", label: "Enable Background Music", type: "switch" },
      { key: "track_name", label: "Track Name", type: "text" },
      { key: "track_url", label: "Music File", type: "audio" },
    ],
  },
  { key: "theme", label: "Theme", type: "theme" },
  {
    key: "notifications", label: "Notifications", type: "object",
    fields: [
      { key: "email_enabled", label: "Email me when a guest RSVPs", type: "switch" },
    ],
  },
];

function FileField({ value, onChange, accept, audio }) {
  const [busy, setBusy] = useState(false);
  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadFile(file);
      onChange(url);
      toast.success("Uploaded");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="Paste URL or upload"
          className="bg-white border-wed-line" />
        <label className="shrink-0">
          <input type="file" accept={accept} className="hidden" onChange={handle} />
          <span className="inline-flex items-center gap-2 h-10 px-4 rounded-md border border-wed-line bg-white cursor-pointer text-sm hover:bg-wed-surface">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload
          </span>
        </label>
      </div>
      {value && !audio && <img src={value} alt="" className="h-24 rounded-lg object-cover border border-wed-line" />}
      {value && audio && <audio src={value} controls className="w-full" />}
    </div>
  );
}

function Field({ cfg, value, onChange }) {
  const common = "bg-white border-wed-line";
  if (cfg.type === "textarea")
    return <Textarea value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} rows={3} />;
  if (cfg.type === "image")
    return <FileField value={value} onChange={onChange} accept="image/*,video/*" />;
  if (cfg.type === "audio")
    return <FileField value={value} onChange={onChange} accept="audio/*" audio />;
  if (cfg.type === "switch")
    return <div className="pt-1"><Switch checked={!!value} onCheckedChange={onChange} data-testid={`switch-${cfg.key}`} /></div>;
  if (cfg.type === "select")
    return (
      <select value={value || cfg.options[0]} onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-md border border-wed-line bg-white px-3 text-sm w-full">
        {cfg.options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  const inputType = cfg.type === "datetime" ? "datetime-local" : cfg.type === "date" ? "date" : cfg.type === "number" ? "number" : "text";
  return <Input type={inputType} value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} />;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [wedding, setWedding] = useState(null);
  const [stats, setStats] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  const [active, setActive] = useState("hero");
  const [tab, setTab] = useState("content");
  const [saving, setSaving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      const [{ data: w }, { data: s }, { data: r }] = await Promise.all([
        api.get("/wedding"), api.get("/wedding/stats"), api.get("/wedding/rsvps"),
      ]);
      setWedding(w); setStats(s); setRsvps(r);
    } catch {
      setLoadFailed(true);
    }
  }, []);

  const deleteRsvp = async (rsvp) => {
    if (!window.confirm(`Delete the RSVP from ${rsvp.name}?`)) return;
    try {
      await api.delete(`/wedding/rsvps/${rsvp.id}`);
      await load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    }
  };

  useEffect(() => { load(); }, [load]);

  const setContent = (section, data) =>
    setWedding((w) => ({ ...w, content: { ...w.content, [section]: data } }));

  const saveSection = async (section) => {
    setSaving(true);
    try {
      const { data } = await api.put("/wedding/content", { section, data: wedding.content[section] });
      // Take only this section from the reply, so unsaved edits elsewhere are kept.
      setWedding((w) => ({ ...w, content: { ...w.content, [section]: data.content[section] } }));
      toast.success("Saved");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });

  const payNow = async () => {
    setPaying(true);
    try {
      // ensure latest hero saved for slug naming
      await api.put("/wedding/content", { section: "hero", data: wedding.content.hero });
      const ok = await loadRazorpayScript();
      if (!ok) { toast.error("Failed to load payment gateway"); setPaying(false); return; }
      const { data: order } = await api.post("/payments/create-order");
      if (order.already_paid) { // an earlier payment went through
        await load();
        setPaying(false);
        return;
      }
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "ForeverBegins",
        description: "Wedding Website — Publish",
        order_id: order.order_id,
        prefill: { name: order.name, email: order.email },
        theme: { color: "#C27A7E" },
        handler: async (resp) => {
          try {
            const { data } = await api.post("/payments/verify", {
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            setWedding(data.wedding);
            toast.success("Payment successful! Your website is live 🎉");
          } catch (err) {
            toast.error(formatApiError(err.response?.data?.detail) || "Verification failed");
          } finally {
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      rzp.open();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
      setPaying(false);
    }
  };

  if (loadFailed && !wedding) {
    return (
      <div className="min-h-screen flex flex-col gap-6 items-center justify-center bg-wed-bg text-wed-muted">
        <p className="font-display text-2xl">We could not load your dashboard.</p>
        <Button onClick={load} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white">Try again</Button>
      </div>
    );
  }
  if (!wedding) {
    return <div className="min-h-screen flex items-center justify-center bg-wed-bg font-display text-2xl text-wed-muted">Loading…</div>;
  }

  const publicUrl = wedding.slug ? `${window.location.origin}/w/${wedding.slug}` : "";
  const sectionCfg = SECTIONS.find((s) => s.key === active);

  // Payment wall — a new/unpaid account must pay ₹1499 before building.
  if (!wedding.is_paid) {
    return (
      <div className="min-h-screen bg-wed-bg font-body">
        <header className="sticky top-0 z-30 bg-white border-b border-wed-line">
          <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
            <div className="font-accent text-xl">Forever<span className="text-wed-accent">Wed</span></div>
            <div className="flex items-center gap-3">
              <span className="hidden sm:block text-sm text-wed-muted">{user?.email}</span>
              <Button data-testid="logout-btn" variant="outline" size="sm" className="rounded-full border-wed-line gap-2" onClick={() => { logout(); navigate("/"); }}>
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </div>
          </div>
        </header>

        <div className="max-w-xl mx-auto px-5 py-16 md:py-24 text-center">
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-wed-accent">
            <Sparkles className="h-4 w-4" /> One last step
          </span>
          <h1 className="mt-5 font-display text-4xl md:text-5xl font-light">Unlock your wedding website</h1>
          <p className="mt-4 text-wed-muted">Make a one-time payment of ₹1499 to start building. You'll get unlimited edits and your own unique shareable link the moment you pay.</p>

          <div className="mt-10 bg-white border border-wed-line rounded-3xl p-8 md:p-10 shadow-sm text-left">
            <div className="flex items-end justify-between">
              <div>
                <div className="font-display text-6xl">₹1499</div>
                <div className="mt-1 text-xs uppercase tracking-[0.2em] text-wed-muted">one-time · per wedding</div>
              </div>
              <div className="h-12 w-12 rounded-xl bg-wed-sage flex items-center justify-center text-wed-accent"><Lock className="h-5 w-5" /></div>
            </div>
            <ul className="mt-8 space-y-3 text-sm text-wed-ink">
              {["All 13 wedding sections", "Unique shareable link", "Unlimited content edits", "RSVP collection + email alerts", "5 elegant themes to choose from"].map((t) => (
                <li key={t} className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-wed-accent" /> {t}</li>
              ))}
            </ul>
            <Button data-testid="pay-now-btn" onClick={payNow} disabled={paying}
              className="mt-9 w-full rounded-full bg-wed-accent hover:bg-wed-ink text-white h-12 text-base">
              {paying ? <Loader2 className="h-5 w-5 animate-spin" /> : "Pay ₹1499 & Start Building"}
            </Button>
            <p className="mt-4 text-center text-xs text-wed-muted">Secured by Razorpay · Cards, UPI &amp; Netbanking</p>
          </div>
          <div className="mt-8"><DeleteAccount /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-wed-bg font-body">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-wed-line">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="font-accent text-xl">Forever<span className="text-wed-accent">Wed</span></div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-wed-muted">{user?.email}</span>
            <Button data-testid="logout-btn" variant="outline" size="sm" className="rounded-full border-wed-line gap-2" onClick={() => { logout(); navigate("/"); }}>
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Eye, label: "Website Visitors", value: stats?.visitors ?? 0, tid: "stat-visitors" },
            { icon: Users, label: "Total RSVPs", value: stats?.total_rsvps ?? 0, tid: "stat-rsvps" },
            { icon: CheckCircle2, label: "Confirmed Guests", value: stats?.confirmed_guests ?? 0, tid: "stat-guests" },
          ].map((c) => (
            <div key={c.label} data-testid={c.tid} className="bg-white border border-wed-line rounded-2xl p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-wed-sage flex items-center justify-center text-wed-accent"><c.icon className="h-5 w-5" /></div>
              <div>
                <div className="font-display text-4xl leading-none">{c.value}</div>
                <div className="text-xs uppercase tracking-wider text-wed-muted mt-1">{c.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Live link banner (account is paid) */}
        <div className="mt-6">
          <div data-testid="published-banner" className="bg-wed-ink text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-wed-gold text-xs uppercase tracking-[0.25em]"><Sparkles className="h-4 w-4" /> Your website is live</div>
              <div className="mt-2 font-display text-2xl break-all">{publicUrl}</div>
            </div>
            <div className="flex gap-3">
              <Button data-testid="copy-link-btn" onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success("Link copied"); }}
                className="rounded-full bg-white text-wed-ink hover:bg-wed-gold gap-2"><Copy className="h-4 w-4" /> Copy Link</Button>
              <a href={publicUrl} target="_blank" rel="noreferrer">
                <Button data-testid="view-site-btn" variant="outline" className="rounded-full border-white/40 text-white hover:bg-white/10 gap-2"><ExternalLink className="h-4 w-4" /> View</Button>
              </a>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 border-b border-wed-line">
          {[{ k: "content", l: "Content" }, { k: "rsvp", l: `RSVPs (${rsvps.length})` }].map((t) => (
            <button key={t.k} data-testid={`tab-${t.k}`} onClick={() => setTab(t.k)}
              className={`px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t.k ? "border-wed-accent text-wed-ink" : "border-transparent text-wed-muted"}`}>
              {t.l}
            </button>
          ))}
        </div>

        {tab === "content" ? (
          <div className="mt-6 grid lg:grid-cols-[240px_1fr] gap-6">
            {/* Section nav */}
            <nav className="bg-white border border-wed-line rounded-2xl p-2 h-fit lg:sticky lg:top-24">
              {SECTIONS.map((s) => (
                <button key={s.key} data-testid={`nav-${s.key}`} onClick={() => setActive(s.key)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${active === s.key ? "bg-wed-sage text-wed-ink font-medium" : "text-wed-muted hover:bg-wed-surface"}`}>
                  {s.label}
                </button>
              ))}
            </nav>

            {/* Editor */}
            <div className="bg-white border border-wed-line rounded-2xl p-6 md:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-3xl">{sectionCfg.label}</h2>
                <Button data-testid="save-section-btn" onClick={() => saveSection(active)} disabled={saving}
                  className="rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save
                </Button>
              </div>

              {sectionCfg.type === "object" && (
                <div className="space-y-5 max-w-2xl">
                  {sectionCfg.fields.map((f) => (
                    <div key={f.key}>
                      <Label className="text-xs uppercase tracking-wider text-wed-muted">{f.label}</Label>
                      <div className="mt-2">
                        <Field cfg={f} value={wedding.content[active]?.[f.key]}
                          onChange={(v) => setContent(active, { ...wedding.content[active], [f.key]: v })} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sectionCfg.type === "array" && (
                <ArrayEditor section={active} cfg={sectionCfg}
                  items={wedding.content[active] || []} onItems={(items) => setContent(active, items)} />
              )}

              {sectionCfg.type === "gallery" && (
                <GalleryEditor items={wedding.content.gallery || []} onItems={(items) => setContent("gallery", items)} />
              )}

              {sectionCfg.type === "theme" && (
                <div>
                  <p className="text-sm text-wed-muted mb-5">Pick a look for your wedding website. Changes apply live once you save and the site is published.</p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {THEMES.map((t) => {
                      const selected = (wedding.content.theme || "romance") === t.key;
                      return (
                        <button
                          key={t.key}
                          data-testid={`theme-${t.key}`}
                          onClick={() => setContent("theme", t.key)}
                          className={`text-left rounded-2xl border-2 overflow-hidden transition-all ${selected ? "border-wed-accent ring-2 ring-wed-accent/30" : "border-wed-line hover:border-wed-accent/50"}`}
                        >
                          <div className="h-24 flex items-end p-3" style={{ backgroundColor: t.swatch.bg }}>
                            <div className="flex gap-2">
                              <span className="h-7 w-7 rounded-full border border-black/10" style={{ backgroundColor: t.swatch.accent }} />
                              <span className="h-7 w-7 rounded-full border border-black/10" style={{ backgroundColor: t.swatch.gold }} />
                            </div>
                          </div>
                          <div className="px-4 py-3 flex items-center justify-between bg-white">
                            <span className="font-display text-xl">{t.name}</span>
                            {selected && <CheckCircle2 className="h-5 w-5 text-wed-accent" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 bg-white border border-wed-line rounded-2xl overflow-hidden">
            {rsvps.length === 0 ? (
              <div className="p-12 text-center text-wed-muted">No RSVPs yet. Share your link to start collecting responses.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm" data-testid="rsvp-table">
                  <thead className="bg-wed-surface text-wed-muted">
                    <tr>
                      {["Name", "Phone", "Attending", "Guests", "Date", ""].map((h) => (
                        <th key={h} className="text-left font-medium px-5 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rsvps.map((r) => (
                      <tr key={r.id} className="border-t border-wed-line">
                        <td className="px-5 py-3 font-medium">{r.name}</td>
                        <td className="px-5 py-3">{r.phone}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs ${r.attending ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                            {r.attending ? "Yes" : "No"}
                          </span>
                        </td>
                        <td className="px-5 py-3">{r.guests}</td>
                        <td className="px-5 py-3 text-wed-muted">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td className="px-5 py-3">
                          <button data-testid={`delete-rsvp-${r.id}`} aria-label={`Delete RSVP from ${r.name}`} onClick={() => deleteRsvp(r)} className="text-wed-muted hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        <div className="mt-12 text-center"><DeleteAccount /></div>
      </div>
    </div>
  );
}

function ArrayEditor({ section, cfg, items, onItems }) {
  const add = () => onItems([...(items || []), { id: crypto.randomUUID() }]);
  const remove = (i) => onItems(items.filter((_, idx) => idx !== i));
  const update = (i, key, val) => onItems(items.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));

  return (
    <div className="space-y-5">
      {(items || []).map((it, i) => (
        <div key={it.id || i} className="border border-wed-line rounded-xl p-5 bg-wed-bg/40">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs uppercase tracking-wider text-wed-muted">{cfg.label} #{i + 1}</span>
            <Button data-testid={`remove-${section}-${i}`} variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={() => remove(i)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {cfg.item.map((f) => (
              <div key={f.key} className={f.type === "textarea" || f.type === "image" ? "sm:col-span-2" : ""}>
                <Label className="text-xs uppercase tracking-wider text-wed-muted">{f.label}</Label>
                <div className="mt-2">
                  <Field cfg={f} value={it[f.key]} onChange={(v) => update(i, f.key, v)} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <Button data-testid={`add-${section}-btn`} variant="outline" onClick={add} className="rounded-full border-wed-line border-dashed gap-2 w-full">
        <Plus className="h-4 w-4" /> {cfg.addLabel}
      </Button>
    </div>
  );
}

function GalleryEditor({ items, onItems }) {
  const [busy, setBusy] = useState(false);
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadFile(file);
        uploaded.push({ id: crypto.randomUUID(), image: url });
      }
      onItems([...(items || []), ...uploaded]);
      toast.success(`${uploaded.length} photo(s) added`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setBusy(false);
    }
  };
  const remove = (i) => onItems(items.filter((_, idx) => idx !== i));

  return (
    <div>
      <label>
        <input type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} data-testid="gallery-upload-input" />
        <span className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-dashed border-wed-line bg-white cursor-pointer text-sm hover:bg-wed-surface">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />} Upload Photos
        </span>
      </label>
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {(items || []).map((g, i) => (
          <div key={g.id || i} className="relative group rounded-xl overflow-hidden border border-wed-line">
            <img src={g.image} alt="" className="h-32 w-full object-cover" />
            <button data-testid={`gallery-remove-${i}`} onClick={() => remove(i)}
              className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
