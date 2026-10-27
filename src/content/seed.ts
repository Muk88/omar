/**
 * Starter content loaded into the CMS by the seed (see src/cms/seed.ts).
 * Only facts supplied in the brief are stated. Everything else is marked
 * "[Add verified content]" or "[Sample …]" so nothing unverified goes live by accident.
 */
export const TODO = "[Add verified content]";

/** Official photos in public/images/hassan, uploaded to the media library by the seed. */
export const seedPhotos = {
  cutout: { file: "hassan-omar-cutout.webp", alt: "Hassan Omar, UDA Secretary General" },
  rallyPortrait: { file: "hassan-omar-rally-portrait.jpg", alt: "Hassan Omar addressing supporters at a UDA event" },
  rally: { file: "hassan-omar-rally.jpg", alt: "Hassan Omar speaking with a raised fist at a UDA gathering" },
  pressBriefing: { file: "hassan-omar-press-briefing.jpg", alt: "Hassan Omar addressing a UDA press briefing" },
  meeting: { file: "hassan-omar-meeting.jpg", alt: "Hassan Omar speaking at a UDA meeting" },
  seated: { file: "hassan-omar-seated.jpg", alt: "Hassan Omar seated at a UDA event" },
} as const;
export type SeedPhoto = keyof typeof seedPhotos;

export const seedSettings = {
  phone: "[Add office phone]",
  email: "",
  mediaEmail: "",
  address: "[Add office address], Mombasa, Kenya",
  whatsapp: "",
  socials: [
    { platform: "x", url: "#", handle: "[Add handle]" },
    { platform: "facebook", url: "#", handle: "[Add page]" },
    { platform: "instagram", url: "#", handle: "[Add handle]" },
    { platform: "tiktok", url: "#", handle: "[Add handle]" },
    { platform: "youtube", url: "#", handle: "[Add channel]" },
  ],
  publishedBy: "Published by [Add publisher name and address]",
  partyUrl: "",
};

export const seedHome = {
  eyebrow: "Mombasa Governor 2027",
  tagline: "UDA Secretary General | Mombasa Governor 2027",
  intro:
    "Secretary General of the United Democratic Alliance, former Senator for Mombasa County, former Member of the East African Legislative Assembly, lawyer and human rights advocate.",
  aboutHeading: "From student leader to Secretary General",
  aboutBody: `Hassan Omar Hassan has served as Secretary General of the United Democratic Alliance (UDA) since August 2024, having previously served as the party's Vice Chairman. He was Senator for Mombasa County from 2013 to 2017 and later a Member of the East African Legislative Assembly. Before elective politics he worked as a lawyer and human rights advocate, and his public life began in student leadership. ${TODO}`,
  keyNumbers: [
    { value: 2013, label: "Elected Senator for Mombasa County" },
    { value: 2024, label: "Became UDA Secretary General" },
    { value: 2027, label: "Running for Governor of Mombasa" },
  ],
  videoTitle: "[Add featured video]",
};

export const seedAbout = {
  intro:
    "Lawyer, human rights advocate, former Senator for Mombasa County, former Member of the East African Legislative Assembly and Secretary General of the United Democratic Alliance.",
  biography: [
    "Hassan Omar Hassan is the Secretary General of the United Democratic Alliance (UDA), a role he has held since August 2024. He previously served as the party's Vice Chairman.",
    "He represented Mombasa County in the Senate from 2013 to 2017 and later served as a Member of the East African Legislative Assembly (EALA).",
    "Before elective office he worked as a lawyer and human rights advocate. His public life began in student leadership.",
    `${TODO} (early life, education, family and career details).`,
  ],
  values: [
    { title: "Service", text: TODO },
    { title: "Justice and human rights", text: TODO },
    { title: "Integrity", text: TODO },
    { title: "Inclusion", text: TODO },
  ],
  personalStory: [`${TODO} (his personal story, in his own words, approved by the office).`],
};

export const seedParty = {
  intro:
    "As Secretary General of the United Democratic Alliance, Hassan Omar leads the party secretariat and works with party organs across Kenya.",
  role: [
    "Hassan Omar has served as Secretary General of the United Democratic Alliance (UDA) since August 2024, having previously served as the party's Vice Chairman.",
    `${TODO} (responsibilities of the Secretary General, approved by the party).`,
  ],
  agenda: [
    { title: "[Add agenda point]", text: "Use the party's official wording." },
    { title: "[Add agenda point]", text: "Use the party's official wording." },
    { title: "[Add agenda point]", text: "Use the party's official wording." },
  ],
};

export const seedPillars = [
  { title: "Jobs and Youth", icon: "briefcase", featured: true },
  { title: "Port and Blue Economy", icon: "anchor", featured: true },
  { title: "Healthcare", icon: "heart-pulse", featured: true },
  { title: "Education", icon: "graduation-cap", featured: true },
  { title: "Water", icon: "droplets", featured: true },
  { title: "Women and PWD Inclusion", icon: "users", featured: true },
  { title: "Housing", icon: "building", featured: false },
  { title: "Tourism", icon: "palmtree", featured: false },
  { title: "Security", icon: "shield", featured: false },
].map((p, i) => ({ ...p, summary: TODO, order: i + 1 }));

export const seedTimeline = [
  { title: "Student leader", period: "[Add years]", role: "student", description: `His public life began in student leadership. ${TODO}` },
  { title: "Lawyer and human rights advocate", period: "[Add years]", role: "rights", description: `Worked as a lawyer and human rights advocate. ${TODO}` },
  { title: "Senator for Mombasa County", period: "2013 – 2017", role: "senate", description: `Represented Mombasa County in the Senate of Kenya. ${TODO}` },
  { title: "Member of the East African Legislative Assembly", period: "[Add years]", role: "eala", description: `Represented Kenya at the East African Legislative Assembly (EALA). ${TODO}` },
  { title: "Vice Chairman, United Democratic Alliance", period: "[Add years] – 2024", role: "uda", description: `Served as Vice Chairman of the UDA. ${TODO}` },
  { title: "Secretary General, United Democratic Alliance", period: "Aug 2024 – present", role: "uda", description: `Leads the UDA party secretariat. ${TODO}` },
].map((t, i) => ({ ...t, order: i + 1 }));

const inDays = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString();

export const seedPosts = [
  { title: "[Sample] Press statement headline: replace or delete", category: "press-statement", image: "pressBriefing" as SeedPhoto, featured: true, publishedAt: inDays(-2) },
  { title: "[Sample] Party update from the Secretary General", category: "party", image: "meeting" as SeedPhoto, featured: true, publishedAt: inDays(-6) },
  { title: "[Sample] Community engagement in Mombasa", category: "mombasa", image: "seated" as SeedPhoto, featured: true, publishedAt: inDays(-12) },
].map((p) => ({ ...p, excerpt: TODO, tags: ["sample"] }));

export const seedEvents = [
  { title: "[Sample event: replace or delete]", startDate: inDays(14), town: "Mombasa", venue: "[Add venue]", scope: "mombasa" },
  { title: "[Sample event: replace or delete]", startDate: inDays(30), town: "Mombasa", venue: "[Add venue]", scope: "mombasa" },
  { title: "[Sample UDA event: replace or delete]", startDate: inDays(45), town: "[Add town]", venue: "[Add venue]", scope: "national" },
  { title: "[Sample past event: replace or delete]", startDate: inDays(-20), town: "Mombasa", venue: "[Add venue]", scope: "mombasa" },
].map((e) => ({ ...e, summary: TODO }));

export const seedProjects = [
  { title: "[Sample project: replace or delete]", category: "youth", status: "ongoing", image: "rally" as SeedPhoto },
  { title: "[Sample project: replace or delete]", category: "rights", status: "completed", image: "meeting" as SeedPhoto },
  { title: "[Sample project: replace or delete]", category: "community", status: "planned", image: "seated" as SeedPhoto },
].map((p) => ({ ...p, summary: TODO, goal: TODO, location: "Mombasa" }));

export const seedGallery: { image: SeedPhoto; caption: string; album: string }[] = [
  { image: "pressBriefing", caption: "Addressing a UDA press briefing", album: "UDA" },
  { image: "rally", caption: "Speaking at a UDA gathering", album: "UDA" },
  { image: "meeting", caption: "At a UDA meeting", album: "UDA" },
  { image: "seated", caption: "At a UDA event", album: "UDA" },
  { image: "rallyPortrait", caption: "Addressing supporters", album: "UDA" },
];

const REVIEW = "[Draft for review by legal counsel before publication. Replace all bracketed items.]";

export const seedLegal = {
  privacy: [
    REVIEW,
    "This policy explains how the office of Hassan Omar Hassan (“we”, “us”) handles personal data collected through this website, in line with the principles of the Data Protection Act, 2019 (Kenya).",
    "## Who is responsible",
    "The data controller is [Add legal name of the office], [Add postal address], Mombasa, Kenya. Contact for data protection matters: [Add email].",
    "## What we collect",
    "When you use the Contact Us form we collect your name, email address and message, and, if you choose to give them, your phone number and organisation. We do not ask for your ward, ID number or political affiliation.",
    "To protect the form from spam we store a one-way, salted hash of your IP address. We cannot recover your IP address from it.",
    "We use privacy-friendly analytics that do not use cookies and do not identify individual visitors. We only see aggregate figures such as page views.",
    "## Why we use it",
    "We use your details only to read and reply to your message (lawful basis: your consent, given on the form). We do not use them for campaigning, fundraising or marketing, and we never sell them.",
    "## Who can see it",
    "Only authorised staff of the office can see messages. Our website host and email delivery provider process data on our behalf under contract. Some of these providers may store data outside Kenya; we only use providers that apply appropriate safeguards.",
    "## How long we keep it",
    "We keep messages for [Add retention period, e.g. 12 months] and then delete them, unless the law requires otherwise.",
    "## Your rights",
    "You have the right to be informed, to access your data, to object to its use, and to have it corrected or deleted. To use these rights, email [Add email]. We will respond within [Add period].",
    "If you are not satisfied, you may complain to the Office of the Data Protection Commissioner (www.odpc.go.ke).",
    "## Security",
    "Data is stored on secured servers, access is limited to named staff with individual accounts, and connections to this website are encrypted.",
    "## Changes",
    "We will post any changes to this policy on this page and update the date above.",
  ],
  terms: [
    REVIEW,
    "## About this website",
    "This is the official website of Hassan Omar Hassan. It provides information about his work, his role in the United Democratic Alliance and his vision for Mombasa County.",
    "## Accuracy",
    "We work to keep information accurate and up to date. Content is provided for information only. If you notice an error, please tell us through the Contact Us page.",
    "## Use of content",
    "Text and photos on this website belong to the office of Hassan Omar or their owners. Journalists may use material from the press kit with credit. Other reuse needs our written permission.",
    "## Links to other websites",
    "We link to other websites, including the official UDA website and social media. We are not responsible for their content or privacy practices.",
    "## Acceptable use",
    "Do not use this website or its contact form to send unlawful, abusive or misleading content, or to attempt to disrupt the service.",
    "## Governing law",
    "These terms are governed by the laws of Kenya.",
  ],
  cookies: [
    REVIEW,
    "Cookies are small files stored by your browser. This website uses only the cookies it needs to work. We do not use advertising or tracking cookies, so we do not ask for cookie consent.",
    "## Cookies we use",
    "NEXT_LOCALE: remembers your language choice (English or Kiswahili). Kept for 1 year.",
    "Staff-only cookies: signed-in staff of the office receive a login cookie for the admin panel and, when previewing drafts, a preview cookie. Visitors never receive these.",
    "## Third-party content",
    "Videos are embedded with YouTube's privacy-enhanced mode and only load when you press play. If the contact form shows a Cloudflare security check, Cloudflare may set a cookie needed for that check.",
    "## Analytics",
    "Our visitor statistics are cookieless and do not identify you.",
    "## Managing cookies",
    "You can delete or block cookies in your browser settings. If you block the language cookie, the website will simply use your browser's language.",
  ],
};
