/**
 * Admin content definitions. Each field type has an input in views/admin/fields.njk
 * and a parser in src/admin/forms.js. `localized: true` shows English + Kiswahili inputs.
 */
const opts = (obj) => Object.entries(obj).map(([value, label]) => ({ value, label }));

const categories = opts({ news: "News", "press-statement": "Press statement", speech: "Speech", party: "UDA / Party", mombasa: "Mombasa" });
const projectCategories = opts({ youth: "Youth & jobs", education: "Education", health: "Health", rights: "Human rights & justice", community: "Community", legislation: "Legislation" });
const stages = opts({ planned: "Planned", ongoing: "Ongoing", completed: "Completed" });
const roles = opts({ student: "Student leadership", rights: "Law & human rights", senate: "Senate", eala: "EALA", uda: "UDA" });
const icons = opts({ briefcase: "Briefcase (jobs)", anchor: "Anchor (port)", "heart-pulse": "Heart (health)", "graduation-cap": "Cap (education)", droplets: "Water", building: "Building (housing)", palmtree: "Palm tree (tourism)", shield: "Shield (security)", users: "People (inclusion)" });
const scopes = opts({ mombasa: "Mombasa", national: "UDA nationwide" });
const platforms = opts({ x: "X (Twitter)", facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube" });

const publishing = [
  { name: "status", label: "Status", type: "select", options: opts({ draft: "Draft (not visible)", published: "Published" }), default: "draft", side: true },
  {
    name: "publishAt",
    label: "Publish date and time",
    type: "datetime",
    side: true,
    help: "Leave empty to publish now. A future date schedules the item: it appears automatically at that time.",
  },
];

const collections = {
  posts: {
    label: "News & press",
    singular: "News post",
    group: "Content",
    icon: "newspaper",
    publishable: true,
    preview: (d) => `/news/${d.slug}`,
    columns: ["title", "category", "status", "publishAt"],
    fields: [
      { name: "title", label: "Title", type: "text", localized: true, required: true },
      { name: "excerpt", label: "Short summary", type: "textarea", localized: true, help: "One or two sentences shown on cards and when shared on WhatsApp/X/Facebook." },
      { name: "coverImage", label: "Cover image", type: "image" },
      { name: "content", label: "Article", type: "richtext", localized: true },
      { name: "slug", label: "Web address", type: "slug", side: true },
      ...publishing,
      { name: "category", label: "Category", type: "select", options: categories, default: "news", side: true },
      { name: "tags", label: "Tags", type: "tags", side: true, help: "Separate with commas." },
      { name: "featured", label: "Show on home page", type: "checkbox", side: true },
    ],
  },
  events: {
    label: "Events",
    singular: "Event",
    group: "Content",
    icon: "calendar-days",
    publishable: true,
    preview: (d) => `/events/${d.slug}`,
    columns: ["title", "startDate", "scope", "status"],
    sort: (a, b) => (a.startDate < b.startDate ? 1 : -1),
    fields: [
      { name: "title", label: "Title", type: "text", localized: true, required: true },
      { name: "summary", label: "Short summary", type: "textarea", localized: true },
      { name: "image", label: "Image", type: "image" },
      { name: "description", label: "Details", type: "richtext", localized: true },
      { name: "startDate", label: "Starts", type: "datetime", required: true, help: "Kenya time." },
      { name: "endDate", label: "Ends (optional)", type: "datetime" },
      { name: "venue", label: "Venue", type: "text" },
      { name: "town", label: "Town", type: "text", default: "Mombasa" },
      { name: "mapUrl", label: "Map link (Google Maps or OpenStreetMap)", type: "url" },
      { name: "slug", label: "Web address", type: "slug", side: true },
      ...publishing,
      { name: "scope", label: "Type", type: "select", options: scopes, default: "mombasa", side: true },
    ],
  },
  projects: {
    label: "Projects",
    singular: "Project",
    group: "Content",
    icon: "target",
    publishable: true,
    preview: (d) => `/projects/${d.slug}`,
    columns: ["title", "category", "stage", "status"],
    fields: [
      { name: "title", label: "Title", type: "text", localized: true, required: true },
      { name: "summary", label: "Short summary", type: "textarea", localized: true },
      { name: "coverImage", label: "Cover image", type: "image" },
      { name: "goal", label: "Goal", type: "textarea", localized: true },
      { name: "location", label: "Location", type: "text" },
      { name: "impact", label: "Impact (verified results only)", type: "richtext", localized: true },
      { name: "gallery", label: "Photo gallery", type: "images" },
      { name: "slug", label: "Web address", type: "slug", side: true },
      ...publishing,
      { name: "category", label: "Category", type: "select", options: projectCategories, default: "community", side: true },
      { name: "stage", label: "Progress", type: "select", options: stages, default: "ongoing", side: true },
    ],
  },
  timeline: {
    label: "Track record",
    singular: "Timeline item",
    group: "Content",
    icon: "flag",
    columns: ["title", "period", "role", "order"],
    sort: (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0),
    fields: [
      { name: "title", label: "Role / milestone", type: "text", localized: true, required: true },
      { name: "period", label: "Period (e.g. 2013 – 2017)", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", localized: true },
      { name: "highlights", label: "Key achievements (verified only)", type: "list", localized: true },
      { name: "image", label: "Image", type: "image" },
      { name: "role", label: "Category", type: "select", options: roles, default: "uda", side: true },
      { name: "order", label: "Order", type: "number", default: 0, side: true, help: "Lower numbers appear first." },
    ],
  },
  pillars: {
    label: "Vision pillars",
    singular: "Vision pillar",
    group: "Content",
    icon: "heart-pulse",
    preview: (d) => `/vision#${d.slug}`,
    columns: ["title", "order", "featured"],
    sort: (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0),
    fields: [
      { name: "title", label: "Title", type: "text", localized: true, required: true },
      { name: "summary", label: "Summary", type: "textarea", localized: true },
      { name: "body", label: "Full plan (approved policy text only)", type: "richtext", localized: true },
      { name: "slug", label: "Web address", type: "slug", side: true },
      { name: "icon", label: "Icon", type: "select", options: icons, default: "briefcase", side: true },
      { name: "order", label: "Order", type: "number", default: 0, side: true },
      { name: "featured", label: "Show on home page", type: "checkbox", default: true, side: true },
    ],
  },
  gallery: {
    label: "Gallery",
    singular: "Gallery item",
    group: "Media",
    icon: "image",
    columns: ["caption", "type", "album", "date"],
    fields: [
      { name: "type", label: "Type", type: "select", options: opts({ photo: "Photo", video: "Video (YouTube)" }), default: "photo" },
      { name: "image", label: "Photo", type: "image" },
      { name: "youtubeUrl", label: "YouTube link (for videos)", type: "url" },
      { name: "caption", label: "Caption", type: "text", localized: true, required: true },
      { name: "album", label: "Album", type: "text", side: true },
      { name: "date", label: "Date", type: "date", side: true },
    ],
  },
  pressLinks: {
    label: "In the media",
    singular: "Media mention",
    group: "Content",
    icon: "external-link",
    columns: ["title", "outlet", "date"],
    fields: [
      { name: "title", label: "Headline", type: "text", required: true },
      { name: "outlet", label: "Media outlet", type: "text", required: true },
      { name: "url", label: "Link", type: "url", required: true },
      { name: "date", label: "Date", type: "date" },
    ],
  },
};

/** Single pages stored in data/pages.json. */
const pages = {
  home: {
    label: "Home page",
    preview: "",
    fields: [
      { name: "eyebrow", label: "Badge text", type: "text", localized: true },
      { name: "tagline", label: "Headline (use | to split onto two lines)", type: "text", localized: true },
      { name: "intro", label: "Introduction", type: "textarea", localized: true },
      { name: "portrait", label: "Hero portrait (cut-out with transparent background works best)", type: "image" },
      { name: "videoThumb", label: "Featured video card image", type: "image" },
      { name: "aboutHeading", label: "About section heading", type: "text", localized: true },
      { name: "aboutBody", label: "About section text", type: "textarea", localized: true },
      { name: "aboutImage", label: "About section photo", type: "image" },
      {
        name: "keyNumbers",
        label: "Key numbers (verified figures only, up to 4)",
        type: "group",
        max: 4,
        fields: [
          { name: "value", label: "Number", type: "number" },
          { name: "prefix", label: "Before (e.g. KSh)", type: "text" },
          { name: "suffix", label: "After (e.g. +)", type: "text" },
          { name: "label", label: "Label", type: "text", localized: true },
        ],
      },
      { name: "youtubeUrl", label: "Featured YouTube video link", type: "url" },
      { name: "videoTitle", label: "Featured video title", type: "text", localized: true },
    ],
  },
  about: {
    label: "About page",
    preview: "/about",
    fields: [
      { name: "intro", label: "Introduction", type: "textarea", localized: true },
      { name: "portrait", label: "Header photo", type: "image" },
      { name: "biography", label: "Biography", type: "richtext", localized: true },
      { name: "values", label: "Values", type: "group", fields: [{ name: "title", label: "Value", type: "text", localized: true }, { name: "text", label: "Description", type: "textarea", localized: true }] },
      { name: "personalStory", label: "Personal story", type: "richtext", localized: true },
      { name: "storyImage", label: "Personal story photo", type: "image" },
    ],
  },
  party: {
    label: "UDA & the Party page",
    preview: "/uda",
    fields: [
      { name: "intro", label: "Introduction", type: "textarea", localized: true },
      { name: "image", label: "Header photo", type: "image" },
      { name: "role", label: "His role as Secretary General", type: "richtext", localized: true },
      { name: "agenda", label: "Party agenda (official wording)", type: "group", fields: [{ name: "title", label: "Point", type: "text", localized: true }, { name: "text", label: "Description", type: "textarea", localized: true }] },
    ],
  },
  legal: {
    label: "Legal pages",
    preview: "/legal/privacy",
    fields: [
      { name: "lastUpdated", label: "Last updated", type: "date" },
      { name: "privacy", label: "Privacy Policy", type: "richtext", localized: true },
      { name: "terms", label: "Terms of Use", type: "richtext", localized: true },
      { name: "cookies", label: "Cookie Notice", type: "richtext", localized: true },
    ],
  },
  site: {
    label: "Site settings & contacts",
    preview: "/contact",
    fields: [
      { name: "phone", label: "Office phone", type: "text" },
      { name: "email", label: "Office email", type: "email" },
      { name: "mediaEmail", label: "Media inquiries email", type: "email" },
      { name: "address", label: "Office address", type: "textarea", localized: true },
      { name: "whatsapp", label: "WhatsApp number (international format, e.g. 254712345678)", type: "text", help: "The floating WhatsApp button appears once this is filled in." },
      { name: "mapEmbedUrl", label: "Map (OpenStreetMap embed link)", type: "url", help: "openstreetmap.org → Share → HTML → copy the link inside src=\"…\"." },
      { name: "socials", label: "Social media", type: "group", fields: [{ name: "platform", label: "Platform", type: "select", options: platforms }, { name: "url", label: "Link", type: "url" }, { name: "handle", label: "Handle (e.g. @hassanomar)", type: "text" }] },
      { name: "profilePdf", label: "Profile PDF (About page)", type: "document" },
      { name: "manifestoPdf", label: "Manifesto PDF (Vision page)", type: "document" },
      { name: "pressKit", label: "Press kit (Media page)", type: "document" },
      { name: "partyUrl", label: "UDA official website", type: "url" },
      { name: "publishedBy", label: "“Published by” line (footer)", type: "text", localized: true },
    ],
  },
};

module.exports = { collections, pages, categories };
