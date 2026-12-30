import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ChevronLeft, ChevronRight, LogOut, Plus, Trash2, Upload, Copy, ExternalLink, Eye, Users, Heart,
  CheckCircle2, Download, Loader2, Sparkles, ImagePlus, Music as MusicIcon,
} from "lucide-react";
import { api, API_BASE, forInvitation, uploadFile, formatApiError } from "@/lib/api";
import { PLAN_NAMES } from "@/lib/plans";
import { EVENTS, eventOf, isSample, namesOf } from "@/lib/events";
import { sectionsFor } from "@/lib/sections";
import ThemeScene from "@/components/ThemeScenes";
import PlanPicker from "@/components/PlanPicker";
import { useAuth } from "@/context/AuthContext";
import { payFor } from "@/lib/pay";
import { ownBackground, themeOf, themesFor } from "@/lib/themes";
import Celebration, { copyLink, WhatsApp } from "@/components/Celebration";
import { newsOf, shareText, whatsappLink } from "@/lib/share";
import Writer, { canWrite, WriterContext } from "@/components/Writer";
import DeleteAccount from "@/components/DeleteAccount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const planInfo = ({ plan, offers, offline_at, is_live, is_over }) => ({ plan, offers, offline_at, is_live, is_over });

const GROUPS = [
  { key: "start", label: "Start here" },
  { key: "extra", label: "Optional" },
  { key: "settings", label: "Settings" },
];

// Uploads belong to the invitation that is open.
const OpenInvitation = createContext(null);

function FileField({ value, onChange, accept, audio }) {
  const invitation = useContext(OpenInvitation);
  const [busy, setBusy] = useState(false);
  const handle = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadFile(file, invitation);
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

function Field({ cfg, value, onChange, section, title }) {
  const common = "bg-white border-wed-line";
  if (cfg.type === "textarea")
    return (
      <>
        <Textarea value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} rows={cfg.rows || 3} placeholder={cfg.ph} maxLength={cfg.max} />
        {canWrite(section, cfg.key) && <Writer section={section} field={cfg.key} title={title} value={value || ""} onUse={onChange} />}
      </>
    );
  if (cfg.type === "image")
    return <FileField value={ownBackground({ background_image_url: value })} onChange={onChange} accept="image/*,video/*" />;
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
  return <Input type={inputType} value={value || ""} onChange={(e) => onChange(e.target.value)} className={common} placeholder={cfg.ph} maxLength={cfg.max} />;
}

// Opening another invitation starts the editor afresh, so nothing carries over between them.
export default function Dashboard() {
  const [params] = useSearchParams();
  return <Editor key={params.get("invitation") || "only"} />;
}

function Editor() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [wedding, setWedding] = useState(null);
  const [stats, setStats] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  // The open section lives in the address, so a phone's back button returns to the
  // menu. Small screens show either the menu or one section; large ones show both.
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const event = eventOf(wedding?.content.event_type);
  const sections = sectionsFor(event);
  const essentials = sections.filter((s) => s.group === "start" && s.done && !s.optional);
  const picked = sections.find((s) => s.key === params.get("section"));
  const active = picked ? picked.key : "hero";
  const formOpen = !!picked;
  const heading = useRef(null);
  const menuScroll = useRef(0);

  // With only one invitation, the address does not need to name it.
  const requested = params.get("invitation");
  const inAddress = requested ? { invitation: requested } : {};
  const asked = params.get("event");
  const mine = forInvitation(wedding?.id);

  const setActive = (section) => {
    if (!formOpen) menuScroll.current = window.scrollY;
    setParams({ ...inAddress, section }, formOpen ? { replace: true, state: location.state } : { state: { fromMenu: true } });
  };
  const backToMenu = () => (location.state?.fromMenu ? navigate(-1) : setParams(inAddress, { replace: true }));

  useEffect(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    window.scrollTo(0, formOpen ? 0 : menuScroll.current);
    if (formOpen) heading.current?.focus({ preventScroll: true });
  }, [formOpen, active]);

  const [tab, setTab] = useState("content");
  const [showRare, setShowRare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [paying, setPaying] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [unsaved, setUnsaved] = useState([]);
  const [celebrating, setCelebrating] = useState(!!location.state?.celebrate);
  const endCelebration = () => {
    setCelebrating(false);
    if (location.state?.celebrate) navigate(location.pathname + location.search, { replace: true }); // not again after a refresh
  };

  const load = useCallback(async () => {
    setLoadFailed(false);
    try {
      if (asked) return navigate(`/create?event=${encodeURIComponent(asked)}`, { replace: true }); // from an event's page
      if (!requested) {
        const { data: all } = await api.get("/invitations");
        if (all.length !== 1) return navigate(all.length ? "/invitations" : "/create", { replace: true });
      }
      const { data: w } = await api.get("/wedding", requested ? forInvitation(requested) : undefined);
      const [{ data: s }, { data: r }] = await Promise.all([
        api.get("/wedding/stats", forInvitation(w.id)), api.get("/wedding/rsvps", forInvitation(w.id)),
      ]);
      setWedding(w); setStats(s); setRsvps(r);
    } catch (err) {
      if (err.response?.status === 404) navigate("/invitations", { replace: true }); // deleted, or not theirs
      else setLoadFailed(true);
    }
  }, [requested]); // eslint-disable-line react-hooks/exhaustive-deps

  const deleteRsvp = async (rsvp) => {
    if (!window.confirm(`Delete the RSVP from ${rsvp.name}?`)) return;
    try {
      await api.delete(`/wedding/rsvps/${rsvp.id}`, mine);
      await load();
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    }
  };

  useEffect(() => { load(); }, [load]);

  const markUnsaved = (section) => setUnsaved((list) => (list.includes(section) ? list : [...list, section]));

  const setContent = (section, data) => {
    markUnsaved(section);
    setWedding((w) => ({ ...w, content: { ...w.content, [section]: data } }));
  };

  const putSection = async (section) => {
    setUnsaved((list) => list.filter((s) => s !== section)); // edits made while this is saving mark it again
    try {
      return await api.put("/wedding/content", { section, data: wedding.content[section] }, mine);
    } catch (err) {
      markUnsaved(section);
      setActive(section); // show the part that needs fixing
      throw err;
    }
  };

  // Paying and previewing use what is stored, so store every open edit first.
  const saveAll = async () => {
    for (const section of unsaved) await putSection(section);
  };

  const leaveFor = async (page) => {
    setSaving(true);
    try {
      await saveAll();
      navigate(page);
    } catch (err) {
      setTab("content");
      toast.error(formatApiError(err.response?.data?.detail));
      setSaving(false);
    }
  };

  const saveSection = async (section) => {
    setSaving(true);
    try {
      const { data } = await putSection(section);
      // Take only this section from the reply, so unsaved edits elsewhere are kept.
      setWedding((w) => ({ ...w, ...planInfo(data), content: { ...w.content, [section]: data.content[section] } }));
      toast.success("Saved");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  // Save first, so the plan choices are checked against what is really there.
  const openPlans = async () => {
    const { hero } = wedding.content;
    if (namesOf(event, hero).length < (event.both ? 2 : 1) || isSample(event, hero)) {
      setTab("content");
      setActive("hero");
      toast.error(event.both ? "Add both names first. They become part of your link." : "Add the name first. It becomes part of your link.");
      return;
    }
    if (!wedding.is_paid && !wedding.plan && !hero.wedding_date) {
      setTab("content");
      setActive("hero");
      toast.error("Add your event date first. It decides how long your invitation stays online.");
      return;
    }
    setPaying(true);
    try {
      await saveAll();
      const { data } = await api.get("/wedding", mine);
      setWedding(data);
      setChoosing(true);
    } catch (err) {
      setTab("content");
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setPaying(false);
    }
  };

  const choosePlan = async (plan) => {
    setChoosing(false); // an open dialog would block the payment window
    if (plan !== "free") return payNow(plan);
    setPaying(true);
    try {
      const { data } = await api.post("/wedding/publish", { plan }, mine);
      setWedding(data);
      setCelebrating(true);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setPaying(false);
    }
  };

  const payNow = async (plan) => {
    setPaying(true);
    try {
      if (await payFor(plan, wedding.id)) {
        await load(); // replies that were waiting can now be shown
        if (wedding.plan) toast.success("Your plan is upgraded 🎉");
        else setCelebrating(true);
      }
    } catch (err) {
      toast.error(err.response ? formatApiError(err.response.data?.detail) : err.message);
    } finally {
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

  const writer = wedding.writer && {
    ...wedding.writer, invitation: wedding.id, seePlans: openPlans,
    setLeft: (left) => setWedding((w) => ({ ...w, writer: { ...w.writer, left } })),
  };
  const publicUrl = wedding.slug ? `${window.location.origin}/w/${wedding.slug}` : "";
  const sectionCfg = sections.find((s) => s.key === active);
  const planName = PLAN_NAMES[wedding.plan];
  const onlineUntil = wedding.offline_at && new Date(new Date(wedding.offline_at) - 24 * 3600 * 1000)
    .toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const waiting = stats?.waiting_rsvps || 0;
  const wishes = rsvps.filter((r) => r.message);
  const isDone = (s) => !!s.done?.(wedding.content) && !unsaved.includes(s.key);
  const ready = essentials.filter(isDone).length;
  // A section this event seldom needs still shows when it holds something, because guests see it.
  const tuckedAway = (s) => s.rare && !showRare && s.key !== params.get("section") && !wedding.content[s.key]?.length;
  const rare = sections.filter(tuckedAway);

  return (
    <OpenInvitation.Provider value={wedding.id}>
    <WriterContext.Provider value={writer}>
    <div className="min-h-screen bg-wed-bg font-body">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-wed-line">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="font-brand text-xl sm:text-2xl text-wed-accent">ForeverWed</Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <span className="hidden md:block text-sm text-wed-muted">{user?.email}</span>
            <Button data-testid="my-invitations" variant="ghost" size="sm" disabled={saving || paying} onClick={() => leaveFor("/invitations")} className="rounded-full px-2 sm:px-3 text-wed-accent"><span><span className="hidden sm:inline">My </span><span className="capitalize sm:normal-case">invitations</span></span></Button>
            <Button data-testid="logout-btn" aria-label="Logout" variant="outline" size="sm" className="rounded-full border-wed-line gap-2" onClick={async () => { await logout(); navigate("/"); }}>
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 py-8">
        {/* On a phone, an open section has the screen to itself */}
        <div className={formOpen && tab === "content" ? "hidden lg:block" : ""}>
        <button data-testid="change-design" disabled={saving || paying} onClick={() => leaveFor(`/start?invitation=${wedding.id}`)} className="-ml-2 mb-3 min-h-11 px-2 flex items-center gap-1 text-sm text-wed-accent">
          <ChevronLeft aria-hidden="true" className="h-5 w-5" /> {wedding.plan ? "Change design" : "Change event or design"}
        </button>
        {/* Stats */}
        {wedding.plan && <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        </div>}

        {rsvps.length > 0 && !wedding.is_over && (
          <section data-testid="good-news" aria-label="Latest reply" className="mt-4 flex items-start gap-4 rounded-2xl border border-wed-gold/60 bg-[#fdf5e3] p-5">
            <Heart aria-hidden="true" className={`mt-1 h-6 w-6 shrink-0 text-wed-accent ${rsvps[0].attending ? "fill-current" : ""}`} />
            <div className="min-w-0">
              <p className="font-display text-2xl leading-snug [overflow-wrap:anywhere]">{newsOf(rsvps[0])}</p>
              {rsvps[0].message && <p className="mt-1 whitespace-pre-line text-lg [overflow-wrap:anywhere]">“{rsvps[0].message}”</p>}
            </div>
          </section>
        )}
        {wedding.is_over && wedding.is_live && wedding.content.thanks?.enabled && (
          <section data-testid="after-event" className="mt-4 flex flex-col gap-4 rounded-2xl border border-wed-gold/60 bg-[#fdf5e3] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-2xl">We hope it was a wonderful day</p>
              <p className="mt-1">Your link is now a thank-you page. Add your photos, then send it to everyone again.</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button data-testid="after-photos" onClick={() => { setTab("content"); setActive("gallery"); }} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white">Add photos</Button>
              <Button data-testid="after-message" variant="outline" onClick={() => { setTab("content"); setActive("thanks"); }} className="rounded-full border-wed-line bg-white">Write a message</Button>
            </div>
          </section>
        )}

        {wedding.plan ? (
        <div className="mt-6">
          <div data-testid="published-banner" className="bg-[#3d0614] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-wed-gold text-sm"><Sparkles className="h-4 w-4" /> {wedding.is_live ? "Your website is live" : "Your website is offline"}</div>
              <div className="mt-2 font-display text-2xl break-all">{publicUrl}</div>
              <p data-testid="plan-status" className="mt-1 text-sm text-white/75">
                {planName} plan. {wedding.is_live
                  ? onlineUntil && `Online until ${onlineUntil}.`
                  : wedding.offers.some((o) => !o.problems.length) ? "Your event has passed. Upgrade to bring it back, or correct the date." : `Your event has passed. If the date is wrong, correct it in ${event.both ? "Names" : "Name"} & Date.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              {wedding.offers.length > 0 && (
                <Button data-testid="upgrade-btn" onClick={openPlans} disabled={saving || paying}
                  className="rounded-full bg-wed-gold hover:bg-white text-wed-ink gap-2">
                  {paying && <Loader2 className="h-4 w-4 animate-spin" />} Upgrade
                </Button>
              )}
              {wedding.is_live && (
                <Button asChild className="rounded-full bg-[#25d366] hover:bg-[#5be28d] text-[#052e16] gap-2">
                  <a data-testid="whatsapp-btn" href={whatsappLink(shareText(wedding.content, publicUrl, wedding.is_over && wedding.content.thanks?.enabled))} target="_blank" rel="noreferrer"><WhatsApp className="h-4 w-4" /> WhatsApp</a>
                </Button>
              )}
              <Button data-testid="copy-link-btn" onClick={() => copyLink(publicUrl)}
                className="rounded-full bg-white text-wed-ink hover:bg-wed-gold gap-2"><Copy className="h-4 w-4" /> Copy Link</Button>
              <a href={publicUrl} target="_blank" rel="noreferrer">
                <Button data-testid="view-site-btn" variant="outline" className="rounded-full border-white/40 text-white hover:bg-white/10 gap-2"><ExternalLink className="h-4 w-4" /> View</Button>
              </a>
            </div>
          </div>
        </div>
        ) : (
          <div data-testid="draft-banner" className="bg-[#3d0614] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-wed-gold text-sm"><Sparkles className="h-4 w-4" /> Not published yet</div>
              <div className="mt-2 font-display text-2xl">Only you can see this draft</div>
              <p className="mt-1 text-sm text-white/75">Choose a plan to publish it. You will get a link to share and can collect RSVPs, and you can keep editing afterwards.</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button data-testid="preview-btn" onClick={() => leaveFor(`/preview?invitation=${wedding.id}`)} disabled={saving || paying}
                className="rounded-full bg-white text-wed-ink hover:bg-wed-gold gap-2"><Eye className="h-4 w-4" /> Preview</Button>
              <Button data-testid="publish-btn" onClick={openPlans} disabled={saving || paying}
                className="rounded-full bg-wed-gold hover:bg-white text-wed-ink gap-2">
                {paying && <Loader2 className="h-4 w-4 animate-spin" />} Publish
              </Button>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-8 flex gap-2 border-b border-wed-line">
          {[{ k: "content", l: "Content" }, { k: "rsvp", l: `RSVPs (${rsvps.length + waiting})` }, ...(wedding.plan ? [{ k: "wishes", l: `Wishes (${wishes.length})` }] : [])].map((t) => (
            <button key={t.k} data-testid={`tab-${t.k}`} onClick={() => setTab(t.k)}
              className={`px-3 sm:px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t.k ? "border-wed-accent text-wed-ink" : "border-transparent text-wed-muted"}`}>
              {t.l}
            </button>
          ))}
        </div>
        </div>

        {tab === "content" ? (
          <div className="lg:mt-6 grid lg:grid-cols-[240px_1fr] gap-6">
            {/* Section nav */}
            <nav aria-label="Invitation sections" className={`${formOpen ? "hidden lg:block" : "mt-6 lg:mt-0"} bg-white border border-wed-line rounded-2xl p-2 h-fit lg:sticky lg:top-24`}>
              <div className="px-4 pt-3 pb-2" data-testid="progress">
                <p className="text-sm text-wed-ink">
                  {ready === essentials.length ? "The essentials are ready" : `${ready} of ${essentials.length} essentials ready`}
                </p>
                <div className="mt-2 h-1.5 rounded-full bg-wed-surface overflow-hidden" aria-hidden="true">
                  <div className="h-full bg-wed-accent rounded-full transition-all duration-500" style={{ width: `${(ready / essentials.length) * 100}%` }} />
                </div>
              </div>
              {GROUPS.map((g) => (
                <div key={g.key} className="pt-3">
                  <h3 className="px-4 pb-1 text-xs font-medium text-wed-muted">{g.label}</h3>
                  {sections.filter((s) => s.group === g.key && !tuckedAway(s)).map((s) => (
                    <button key={s.key} data-testid={`nav-${s.key}`} onClick={() => setActive(s.key)} aria-current={active === s.key ? "true" : undefined}
                      className={`w-full flex items-center justify-between gap-2 text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${active === s.key ? "lg:bg-wed-sage text-wed-ink lg:font-medium" : "text-wed-muted hover:bg-wed-surface"}`}>
                      <span className="mr-auto">{s.label}</span>
                      {unsaved.includes(s.key) ? <span className="shrink-0 text-xs text-wed-accent">Not saved</span>
                        : isDone(s) ? <CheckCircle2 role="img" aria-label="Done" data-testid={`done-${s.key}`} className="h-4 w-4 shrink-0 text-wed-accent" /> : null}
                      <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-wed-muted lg:hidden" />
                    </button>
                  ))}
                  {g.key === "extra" && rare.length > 0 && (
                    <button data-testid="more-sections" onClick={() => setShowRare(true)} className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-wed-accent hover:bg-wed-surface">
                      + Add {rare.map((s) => s.label.toLowerCase()).join(" or ")}
                    </button>
                  )}
                </div>
              ))}
            </nav>

            {/* Editor */}
            <div className={formOpen ? "" : "hidden lg:block"}>
            <button data-testid="back-to-menu" onClick={backToMenu} className="lg:hidden -ml-2 mb-3 min-h-11 px-2 flex items-center gap-1 text-sm font-medium text-wed-ink">
              <ChevronLeft aria-hidden="true" className="h-5 w-5" /> All sections
            </button>
            <div className="bg-white border border-wed-line rounded-2xl p-6 md:p-8">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 ref={heading} tabIndex={-1} className="font-display text-3xl outline-none">{sectionCfg.label}</h2>
                  {sectionCfg.hint && <p className="mt-1 text-sm text-wed-muted">{sectionCfg.hint}</p>}
                </div>
                <Button data-testid="save-section-btn" onClick={() => saveSection(active)} disabled={saving}
                  className="rounded-full bg-wed-accent hover:bg-wed-ink text-white gap-2">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save
                </Button>
              </div>

              {sectionCfg.type === "object" && (
                <div className="space-y-5 max-w-2xl">
                  {sectionCfg.fields.map((f) => (
                    <div key={`${active}-${f.key}`}>
                      <Label className="text-xs uppercase tracking-wider text-wed-muted">{f.label}</Label>
                      <div className="mt-2">
                        <Field cfg={f} section={active} value={wedding.content[active]?.[f.key]}
                          onChange={(v) => setContent(active, { ...wedding.content[active], [f.key]: v })} />
                      </div>
                    </div>
                  ))}
                  {active === "thanks" && (
                    <Button data-testid="see-thanks" variant="outline" disabled={saving || paying} onClick={() => leaveFor(`/preview?invitation=${wedding.id}&after=1`)} className="rounded-full border-wed-line gap-2"><Eye className="h-4 w-4" /> See the thank-you page</Button>
                  )}
                </div>
              )}

              {sectionCfg.type === "array" && (
                <ArrayEditor section={active} cfg={sectionCfg}
                  items={wedding.content[active] || []} onItems={(items) => setContent(active, items)} />
              )}

              {sectionCfg.type === "gallery" && (
                <GalleryEditor items={wedding.content.gallery || []} onItems={(items) => setContent("gallery", items)} />
              )}
            </div>
            </div>
          </div>
        ) : tab === "wishes" ? (
          wishes.length ? (
            <div data-testid="wishes" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishes.map((r) => (
                <figure key={r.id} className="rounded-2xl border border-wed-line bg-white p-6">
                  <blockquote className="whitespace-pre-line text-lg leading-relaxed [overflow-wrap:anywhere]">“{r.message}”</blockquote>
                  <figcaption className="mt-3 font-display text-xl text-wed-accent [overflow-wrap:anywhere]">{r.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="mt-6 rounded-2xl border border-wed-line bg-white p-12 text-center text-wed-muted">Guests can leave you a wish when they reply. You will find them all here.</p>
        ) : (
          <div className="mt-6 space-y-4">
          {waiting > 0 && (
            <div data-testid="waiting-rsvps" className="rounded-2xl border border-wed-accent/40 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-wed-ink">
                <strong>{waiting} more {waiting === 1 ? "reply is" : "replies are"} waiting.</strong> The {planName} plan shows your first {rsvps.length}. Upgrade to see everyone.
              </p>
              <Button data-testid="upgrade-rsvps-btn" onClick={openPlans} disabled={saving || paying} className="rounded-full bg-wed-accent hover:bg-wed-ink text-white shrink-0">Upgrade</Button>
            </div>
          )}
          {wedding.plan === "premium" && rsvps.length > 0 && (
            <div className="flex justify-end">
              <a data-testid="download-guests" href={`${API_BASE}/wedding/guest-list.csv?invitation=${wedding.id}`} className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-wed-accent underline underline-offset-4">
                <Download aria-hidden="true" className="h-4 w-4" /> Download guest list
              </a>
            </div>
          )}
          <div className="bg-white border border-wed-line rounded-2xl overflow-hidden">
            {rsvps.length === 0 ? (
              <div className="p-12 text-center text-wed-muted">{wedding.plan ? "No RSVPs yet. Share your link to start collecting responses." : "Guest replies will appear here after you publish."}</div>
            ) : (
              <ul data-testid="rsvp-list" className="divide-y divide-wed-line">
                {rsvps.map((r) => (
                  <li key={r.id} className="flex items-start gap-4 px-5 py-4">
                    <Heart aria-hidden="true" className={`mt-1 h-5 w-5 shrink-0 ${r.attending ? "fill-current text-wed-accent" : "text-wed-muted"}`} />
                    <div className="min-w-0 flex-1">
                      <p className={`text-lg [overflow-wrap:anywhere] ${r.attending ? "font-medium" : "text-wed-muted"}`}>{newsOf(r)}</p>
                      {r.message && <p className="mt-0.5 whitespace-pre-line [overflow-wrap:anywhere]">“{r.message}”</p>}
                      <p className="mt-1 text-sm text-wed-muted"><a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`} className="underline-offset-4 hover:underline">{r.phone}</a>, replied on {new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</p>
                    </div>
                    <button data-testid={`delete-rsvp-${r.id}`} aria-label={`Delete RSVP from ${r.name}`} onClick={() => deleteRsvp(r)} className="grid h-10 w-10 shrink-0 place-items-center text-wed-muted hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          </div>
        )}
        <div className="mt-12 text-center"><DeleteAccount /></div>
        {wedding.plan && <Celebration open={celebrating} onClose={endCelebration} content={wedding.content} url={publicUrl} />}
        <PlanPicker eventType={event.key} open={choosing} onOpenChange={setChoosing} offers={wedding.offers} upgrading={!!wedding.plan} onChoose={choosePlan} />
      </div>
    </div>
    </WriterContext.Provider>
    </OpenInvitation.Provider>
  );
}

function Example({ cfg }) {
  const examples = cfg.item.filter((f) => f.ph);
  return (
    <div data-testid="section-example" className="rounded-xl bg-wed-surface/60 p-5">
      <p className="text-sm font-medium text-wed-ink">Example</p>
      <dl className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        {examples.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
            <dt className="text-xs text-wed-muted">{f.label}</dt>
            <dd className="mt-0.5 italic text-wed-muted">{f.ph}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-wed-muted">Guests never see this example.</p>
    </div>
  );
}

function ArrayEditor({ section, cfg, items, onItems }) {
  const add = () => onItems([...(items || []), { id: crypto.randomUUID() }]);
  const remove = (i) => onItems(items.filter((_, idx) => idx !== i));
  const update = (i, key, val) => onItems(items.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));

  return (
    <div className="space-y-5">
      {!items?.length && <Example cfg={cfg} />}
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
                  <Field cfg={f} section={section} title={it.name || it.title} value={it[f.key]} onChange={(v) => update(i, f.key, v)} />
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
  const invitation = useContext(OpenInvitation);
  const [busy, setBusy] = useState(false);
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const url = await uploadFile(file, invitation);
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
