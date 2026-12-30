import { isSample } from "@/lib/events";

// The editor's sections for one kind of event.
// `ph` is a greyed-out example. It is never saved or shown to guests.
// `done` decides when a section gets its tick.
const filled = (...values) => values.some((v) => typeof v === "string" && v.trim());

// `rare` marks a section this event seldom needs. The editor tucks it away unless it is in use.
export function sectionsFor(event) {
  const skip = event.editor.skip || [];
  return allSections(event).map((s) => ({ ...s, rare: skip.includes(s.key) }));
}

function allSections(event) {
  const e = event.editor;
  const [eventsLabel, eventsHint, eventPh] = e.events;
  const [storyLabel, storyHint, storyPh] = e.story;
  const [familyLabel, familyHint, families] = e.family;
  const single = !event.both;
  const [detailsLabel, detailsHint, details] = e.details;
  const [storyDate, storyTitle, storyText, storyAdd] = e.storyLabels;
  const [eventName, eventAdd] = e.eventLabels;
  const home = event.key === "housewarming";
  return [
    {
      key: "hero", group: "start", label: single ? "Name & Date" : "Names & Date", type: "object",
      hint: single ? "The first thing guests see. The name also becomes part of your link." : "The first thing guests see. Your names also become part of your link.",
      done: (c) => filled(c.hero.bride_name) && (single || filled(c.hero.groom_name)) && !isSample(event, c.hero) && filled(c.hero.wedding_date),
      fields: [
        { key: "bride_name", label: e.names[0], type: "text", ph: event.sample[0] },
        ...(single ? [] : [{ key: "groom_name", label: e.names[1], type: "text", ph: event.sample[1] }]),
        ...(e.number ? [{ key: "number", label: e.number[0], type: "text", ph: e.number[1], max: 3 }] : []),
        { key: "wedding_date", label: e.date, type: "datetime" },
        { key: "welcome_message", label: "Welcome Message", type: "textarea", ph: e.welcome },
        { key: "background_type", label: "Background Type", type: "select", options: ["image", "video"] },
        { key: "background_image_url", label: "Background photo (leave empty for the drawn scene)", type: "image" },
        { key: "envelope", label: "Guests open a sealed envelope first", type: "switch" },
      ],
    },
    {
      key: "events", group: "start", label: eventsLabel, type: "array", addLabel: eventAdd, hint: eventsHint,
      done: (c) => c.events.some((i) => filled(i.name)),
      item: [
        { key: "name", label: eventName, type: "text", ph: eventPh[0] },
        { key: "date", label: "Date", type: "date" },
        { key: "time", label: "Time", type: "text", ph: eventPh[1] },
        { key: "venue", label: home ? "Where in the house (optional)" : "Venue Name", type: "text", ph: eventPh[2] },
        { key: "description", label: "Description", type: "textarea", ph: eventPh[3] },
      ],
    },
    {
      key: "venue", group: "start", label: home ? "Your New Address" : "Venue", type: "object",
      hint: home ? "The address of the new home. It gives guests a map and directions." : "Where it all happens. The address gives guests a map and directions.",
      done: (c) => filled(c.venue.name, c.venue.address),
      fields: [
        { key: "name", label: home ? "Name of the house or building" : "Venue Name", type: "text", ph: home ? "Shanti Nilaya" : "Lakeside Palace" },
        { key: "address", label: "Full Address", type: "textarea", ph: "12 Lake Road, Mysuru, Karnataka 570001" },
        { key: "map_embed_url", label: "Google Maps Embed URL (optional)", type: "text" },
        { key: "map_link", label: "Google Maps Link (optional)", type: "text" },
      ],
    },
    {
      key: "details", group: "start", optional: true, label: detailsLabel, type: "object",
      hint: `${detailsHint} All optional: guests only see what you fill in.`,
      done: (c) => details.some(([key]) => filled(c.details[key])),
      fields: details.map(([key, label, ph]) => ({ key, label, type: "textarea", rows: 2, ph })),
    },
    {
      key: "elders", group: "extra", label: "Parents & Grandparents", type: "array", addLabel: "Add Person",
      hint: "A place of honour near the top, with a photo and their blessing. Photos count towards your plan.",
      done: (c) => (c.elders || []).some((p) => filled(p.name)),
      item: [
        { key: "name", label: "Name", type: "text", ph: "Smt. Lakshmi Rao" },
        { key: "relation", label: "Who they are", type: "text", ph: "Grandmother" },
        { key: "blessing", label: "Their blessing", type: "textarea", ph: "May your home always be full of laughter." },
        { key: "image", label: "Photo", type: "image" },
      ],
    },
    {
      key: "story", group: "extra", label: storyLabel, type: "array", addLabel: storyAdd, hint: storyHint,
      done: (c) => c.story.some((m) => filled(m.title, m.description)),
      item: [
        { key: "date", label: storyDate, type: "text", ph: storyPh[0] },
        { key: "title", label: storyTitle, type: "text", ph: storyPh[1] },
        { key: "description", label: storyText, type: "textarea", ph: storyPh[2] },
        { key: "image", label: "Photo", type: "image" },
      ],
    },
    { key: "gallery", group: "extra", label: "Photo Gallery", type: "gallery",
      hint: "Your favourite photos. Five to ten works well.", done: (c) => c.gallery.length > 0 },
    {
      key: "family", group: "extra", label: familyLabel, type: "object", hint: familyHint,
      done: (c) => filled(c.family.bride_description, families[1] ? c.family.groom_description : ""),
      fields: families.flatMap(([title, details], i) => {
        const side = i ? "groom" : "bride", name = families[1] ? title : "Hosts";
        return [
          { key: `${side}_title`, label: families[1] ? `${name} Title` : "Heading", type: "text", ph: title },
          { key: `${side}_description`, label: families[1] ? `${name} Details` : "Names", type: "textarea", ph: details },
        ];
      }),
    },
    {
      key: "schedule", group: "extra", label: "Schedule", type: "array", addLabel: "Add Schedule Item", hint: e.schedule[0],
      done: (c) => c.schedule.some((i) => filled(i.title)),
      item: [
        { key: "time", label: "Time", type: "text", ph: e.schedule[1][0] },
        { key: "title", label: "Title", type: "text", ph: e.schedule[1][1] },
        { key: "description", label: "Description", type: "textarea", ph: e.schedule[1][2] },
      ],
    },
    {
      key: "dress_code", group: "extra", label: "Dress Code", type: "array", addLabel: "Add Dress Code", hint: e.dress[0],
      done: (c) => c.dress_code.some((i) => filled(i.event_name, i.description)),
      item: [
        { key: "event_name", label: e.dressFor, type: "text", ph: e.dress[1][0] },
        { key: "description", label: "What to wear", type: "textarea", ph: e.dress[1][1] },
      ],
    },
    {
      key: "accommodation", group: "extra", label: "Accommodation", type: "array", addLabel: "Add Hotel",
      hint: "Useful if guests are travelling.",
      done: (c) => c.accommodation.some((i) => filled(i.hotel_name)),
      item: [
        { key: "hotel_name", label: "Hotel Name", type: "text", ph: "Hotel Lakeview" },
        { key: "address", label: "Address", type: "textarea", ph: "5 Palace Road, Mysuru" },
        { key: "contact", label: "Contact Number", type: "text", ph: "+91 98765 43210" },
        { key: "description", label: "Description", type: "textarea", ph: `Ten minutes from the venue. Mention our ${event.one} when booking.` },
      ],
    },
    {
      key: "gifts", group: "extra", label: "Gifts", type: "object",
      hint: "Add a UPI QR code or a link to a list, or leave just the message.",
      done: (c) => filled(c.gifts.upi_qr_url, c.gifts.registry_link),
      fields: [
        { key: "message", label: "Message", type: "textarea", ph: "Your presence is the greatest gift of all." },
        { key: "upi_qr_url", label: "UPI QR Code", type: "image" },
        { key: "registry_link", label: e.registry, type: "text" },
      ],
    },
    {
      key: "music", group: "extra", label: "Music", type: "object",
      hint: "A song guests can play. Switch it on after adding the file.",
      done: (c) => c.music.enabled && filled(c.music.track_url),
      fields: [
        { key: "enabled", label: "Enable Background Music", type: "switch" },
        { key: "track_name", label: "Track Name", type: "text", ph: "Our song" },
        { key: "track_url", label: "Music File", type: "audio" },
      ],
    },
    {
      key: "thanks", group: "extra", label: "After the Event", type: "object",
      hint: "The day after your event, the invitation turns into a thank-you page with your photos. The time, place and RSVP form go away.",
      done: (c) => !!c.thanks?.enabled && filled(c.thanks.message),
      fields: [
        { key: "enabled", label: "Turn into a thank-you page", type: "switch" },
        { key: "message", label: "Your thank-you message", type: "textarea", ph: "Having you there made our day complete." },
      ],
    },
    {
      key: "notifications", group: "settings", label: "Notifications", type: "object",
      fields: [{ key: "email_enabled", label: "Email me when a guest RSVPs", type: "switch" }],
    },
  ];
}
