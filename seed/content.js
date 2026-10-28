/**
 * Starter content loaded on first start (see src/seed.js; reload with `npm run seed -- --force`).
 * Facts below come from public reporting (sources listed in docs/CONTENT_SOURCES.md) and must be
 * confirmed by the office. Nothing here is a policy promise. Unknown details are left empty, so the
 * matching sections stay hidden until the office adds them in the admin panel.
 */

/** Official photos in public/images/hassan, registered in the media library by the seed. */
const seedPhotos = {
  cutout: { file: "hassan-omar-cutout.webp", alt: "Hassan Omar, UDA Secretary General" },
  rallyPortrait: { file: "hassan-omar-rally-portrait.jpg", alt: "Hassan Omar addressing supporters at a UDA event" },
  rally: { file: "hassan-omar-rally.jpg", alt: "Hassan Omar speaking with a raised fist at a UDA gathering" },
  pressBriefing: { file: "hassan-omar-press-briefing.jpg", alt: "Hassan Omar addressing a UDA press briefing" },
  meeting: { file: "hassan-omar-meeting.jpg", alt: "Hassan Omar speaking at a UDA meeting" },
  seated: { file: "hassan-omar-seated.jpg", alt: "Hassan Omar seated at a UDA event" },
};

// Contact details and social links are left empty until the office confirms them (Admin → Site settings).
const seedSettings = {
  phone: "",
  email: "",
  mediaEmail: "",
  address: "Mombasa, Kenya",
  whatsapp: "",
  socials: [],
  publishedBy: "",
  partyUrl: "",
};

const seedHome = {
  eyebrow: "Mombasa Governor 2027",
  tagline: "UDA Secretary General | Mombasa Governor 2027",
  intro:
    "Secretary General of the United Democratic Alliance, Member of the East African Legislative Assembly, Mombasa County's first Senator, lawyer and human rights advocate.",
  aboutHeading: "From student leader to Secretary General",
  aboutBody:
    "Hassan Omar Hassan has served as Secretary General of the United Democratic Alliance (UDA) since August 2024, after serving as the party's Vice Chairperson. He was Mombasa County's first Senator (2013–2017) and was elected to the East African Legislative Assembly in 2022. Before elective politics he was a lawyer and a commissioner of the Kenya National Commission on Human Rights, and his public life began in student leadership at Moi University.",
  keyNumbers: [
    { value: 2013, label: "Elected Mombasa County's first Senator" },
    { value: 2022, label: "Elected to the East African Legislative Assembly" },
    { value: 2024, label: "Became UDA Secretary General" },
    { value: 2027, label: "Aspirant, Governor of Mombasa County" },
  ],
  videoTitle: "",
};

const seedAbout = {
  intro:
    "Lawyer, human rights advocate, Mombasa County's first Senator, Member of the East African Legislative Assembly and Secretary General of the United Democratic Alliance.",
  biography: [
    "Hassan Omar Hassan was educated at Mombasa Primary School and Lenana School, and studied law at Moi University, where he earned a Bachelor of Laws degree.",
    "At university he became a student leader, serving as chairman of the Moi University Students Organisation and in leadership roles in the Kenya National Students Union and the Council for University Students of East Africa.",
    "In January 2007 he was appointed a commissioner of the Kenya National Commission on Human Rights (KNCHR), where he later served as Vice Chairperson and worked on security sector reform. In 2011 he received the Polish Sergio Vieira de Mello Human Rights Prize.",
    "In 2013 he was elected the first Senator for Mombasa County under the Constitution of Kenya 2010, serving until 2017. In 2022 he was the UDA candidate for Governor of Mombasa.",
    "In November 2022 Parliament elected him to represent Kenya in the East African Legislative Assembly (EALA), and he was sworn in in Arusha in December 2022.",
    "He became Vice Chairperson of the United Democratic Alliance in February 2023. On 2 August 2024 the party's National Executive Committee appointed him Secretary General, an appointment confirmed by the Registrar of Political Parties.",
  ],
  values: [],
  personalStory: [],
};

const seedParty = {
  intro:
    "As Secretary General of the United Democratic Alliance, Hassan Omar leads the party secretariat and works with party organs across Kenya.",
  role: [
    "Hassan Omar was appointed Secretary General of the United Democratic Alliance (UDA) by the party's National Executive Committee on 2 August 2024. He had served as the party's Vice Chairperson since February 2023.",
    "The Registrar of Political Parties confirmed the appointment, finding that the process complied with the party's constitution.",
  ],
  // The pillars of the UDA manifesto as described by the party leadership (People Daily, November 2024).
  agenda: [
    { title: "Agriculture", text: "" },
    { title: "Micro, small and medium enterprises (MSME) economy", text: "" },
    { title: "Housing and settlement", text: "" },
    { title: "Healthcare", text: "" },
    { title: "Digital superhighway and creative economy", text: "" },
  ],
};

// Pillar titles only. Plans are published by the office when approved (the page says so meanwhile).
const seedPillars = [
  { title: "Jobs and Youth", icon: "briefcase", featured: true },
  { title: "Port and Blue Economy", icon: "anchor", featured: true },
  { title: "Healthcare", icon: "heart-pulse", featured: true },
  { title: "Education", icon: "graduation-cap", featured: true },
  { title: "Water", icon: "droplets", featured: true },
  { title: "Women and PWD Inclusion", icon: "users", featured: true },
  { title: "Housing", icon: "building", featured: false },
  { title: "Tourism", icon: "palmtree", featured: false },
  { title: "Security", icon: "shield", featured: false },
].map((p, i) => ({ ...p, summary: "", order: i + 1 }));

const seedTimeline = [
  {
    title: "Student leader, Moi University",
    period: "Student years",
    role: "student",
    description: "Chairman of the Moi University Students Organisation, with leadership roles in the Kenya National Students Union and the Council for University Students of East Africa.",
  },
  {
    title: "Commissioner, Kenya National Commission on Human Rights",
    period: "From 2007",
    role: "rights",
    description: "Appointed a KNCHR commissioner in January 2007 and later served as Vice Chairperson, working on security sector reform.",
    highlights: ["Polish Sergio Vieira de Mello Human Rights Prize, 2011"],
  },
  { title: "Senator for Mombasa County", period: "2013 – 2017", role: "senate", description: "Elected Mombasa County's first Senator under the Constitution of Kenya 2010." },
  { title: "UDA candidate for Governor of Mombasa", period: "2022", role: "uda", description: "Contested the Mombasa gubernatorial election on the United Democratic Alliance ticket." },
  {
    title: "Member of the East African Legislative Assembly",
    period: "2022 – present",
    role: "eala",
    description: "Elected by Parliament in November 2022 to represent Kenya in the 5th EALA; sworn in in Arusha in December 2022.",
  },
  { title: "Vice Chairperson, United Democratic Alliance", period: "2023 – 2024", role: "uda", description: "Served as the party's Vice Chairperson from February 2023." },
  {
    title: "Secretary General, United Democratic Alliance",
    period: "Aug 2024 – present",
    role: "uda",
    description: "Appointed by the party's National Executive Committee on 2 August 2024; confirmed by the Registrar of Political Parties.",
  },
].map((t, i) => ({ highlights: [], ...t, order: i + 1 }));

// Two factual news items, written in our own words from public reporting (with the source in the text).
const seedPosts = [
  {
    title: "Hassan Omar confirmed as UDA Secretary General",
    category: "party",
    image: "pressBriefing",
    featured: true,
    publishedAt: "2024-08-06T09:00:00.000Z",
    excerpt: "The Registrar of Political Parties confirmed Hassan Omar's appointment as Secretary General of the United Democratic Alliance.",
    content: [
      "The Registrar of Political Parties has confirmed Hassan Omar as Secretary General of the United Democratic Alliance (UDA), finding that the appointment complied with the party's constitution.",
      "The party's National Executive Committee appointed him on 2 August 2024. He previously served as the party's Vice Chairperson.",
      "Source: The Star and Citizen Digital, August 2024.",
    ],
  },
  {
    title: "Hassan Omar elected to the East African Legislative Assembly",
    category: "news",
    image: "meeting",
    featured: true,
    publishedAt: "2022-11-17T12:00:00.000Z",
    excerpt: "Parliament elected former Mombasa Senator Hassan Omar as one of Kenya's nine members of the East African Legislative Assembly.",
    content: [
      "Parliament elected former Mombasa Senator Hassan Omar as one of Kenya's nine representatives to the 5th East African Legislative Assembly (EALA). He led the Kenya Kwanza nominees in the vote.",
      "The new members took the oath of office in Arusha, Tanzania, in December 2022.",
      "Source: The Star, November and December 2022.",
    ],
  },
];

const seedEvents = []; // add real events in Admin → Events
const seedProjects = []; // add verified projects in Admin → Projects

const seedGallery = [
  { image: "pressBriefing", caption: "Addressing a UDA press briefing", album: "UDA" },
  { image: "rally", caption: "Speaking at a UDA gathering", album: "UDA" },
  { image: "meeting", caption: "At a UDA meeting", album: "UDA" },
  { image: "seated", caption: "At a UDA event", album: "UDA" },
  { image: "rallyPortrait", caption: "Addressing supporters", album: "UDA" },
];

// "In the media": public coverage (verify links still work before launch).
const seedPress = [
  { title: "Registrar of political parties confirms Hassan Omar as new UDA party SG", outlet: "Citizen Digital", url: "https://www.citizen.digital/news/registrar-of-political-parties-confirms-hassan-omar-as-new-uda-party-sg-n347224", date: "2024-08-06" },
  { title: "Political parties registrar Nderitu confirms Omar as UDA secretary general", outlet: "The Star", url: "https://www.the-star.co.ke/news/2024-08-06-political-parties-registrar-nderitu-confirms-omar-as-uda-secretary-general", date: "2024-08-06" },
  { title: "Sankok, Hassan Omar elected to EALA", outlet: "The Star", url: "https://www.the-star.co.ke/news/2022-11-17-sankok-hassan-omar-elected-to-eala", date: "2022-11-17" },
  { title: "Kenya Kwanza nominates Hassan Omar, Sankok to EALA", outlet: "Kenyans.co.ke", url: "https://www.kenyans.co.ke/news/81522-kenya-kwanza-nominates-hassan-omar-sankok-eala", date: "" },
  { title: "Hassan Omar awarded Polish prize", outlet: "The Standard", url: "https://www.standardmedia.co.ke/amp/article/2000043925/hassan-omar-awarded-polish-prize", date: "" },
];

const REVIEW = "[Draft for review by legal counsel before publication. Replace all bracketed items.]";

const seedLegal = {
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
    "Only authorised staff of the office can see messages. Our website host and email provider process data on our behalf under contract. Some of these providers may store data outside Kenya; we only use providers that apply appropriate safeguards.",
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
    "We link to other websites, including the official UDA website, news outlets and social media. We are not responsible for their content or privacy practices.",
    "## Acceptable use",
    "Do not use this website or its contact form to send unlawful, abusive or misleading content, or to attempt to disrupt the service.",
    "## Governing law",
    "These terms are governed by the laws of Kenya.",
  ],
  cookies: [
    REVIEW,
    "Cookies are small files stored by your browser. This website uses only the cookies it needs to work. We do not use advertising or tracking cookies, so we do not ask for cookie consent.",
    "## Cookies we use",
    "lang: remembers your language choice (English or Kiswahili). Kept for 1 year.",
    "ho_session (staff only): signed-in staff of the office receive a login cookie for the admin panel. Visitors never receive it.",
    "## Third-party content",
    "Videos are embedded with YouTube's privacy-enhanced mode and only load when you press play. If the contact form shows a Cloudflare security check, Cloudflare may set a cookie needed for that check.",
    "## Analytics",
    "Our visitor statistics are cookieless and do not identify you.",
    "## Managing cookies",
    "You can delete or block cookies in your browser settings. If you block the language cookie, the website will simply use your browser's language.",
  ],
};

module.exports = {
  seedPhotos,
  seedSettings,
  seedHome,
  seedAbout,
  seedParty,
  seedPillars,
  seedTimeline,
  seedPosts,
  seedEvents,
  seedProjects,
  seedGallery,
  seedPress,
  seedLegal,
};
