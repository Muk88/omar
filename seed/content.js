/**
 * Starter content loaded on first start (see src/seed.js; reload with `npm run seed -- --force`).
 * Sources: the office's biography document (Hassan_Omar_Hassan_Bio_Revised.docx) and public reporting
 * listed in docs/CONTENT_SOURCES.md. Direct quotes are only used where a news outlet reported his exact
 * words; otherwise slides carry a factual statement. Nothing here is a policy promise.
 */

/** Official photos in public/images/hassan, registered in the media library by the seed. */
const seedPhotos = {
  cutout: { file: "hassan-omar-cutout.webp", alt: "Hassan Omar Hassan" },
  podiumCutout: { file: "hassan-omar-cutout-podium.webp", alt: "Hassan Omar Hassan speaking at a podium" },
  addressCutout: { file: "hassan-omar-cutout-address.webp", alt: "Hassan Omar Hassan speaking" },
  rallyCutout: { file: "hassan-omar-cutout-rally.webp", alt: "Hassan Omar Hassan addressing supporters" },
  rallyPortrait: { file: "hassan-omar-rally-portrait.jpg", alt: "Hassan Omar addressing supporters at a UDA event" },
  rally: { file: "hassan-omar-rally.jpg", alt: "Hassan Omar speaking with a raised fist at a UDA gathering" },
  pressBriefing: { file: "hassan-omar-press-briefing.jpg", alt: "Hassan Omar addressing a UDA press briefing" },
  meeting: { file: "hassan-omar-meeting.jpg", alt: "Hassan Omar speaking at a UDA meeting" },
  seated: { file: "hassan-omar-seated.jpg", alt: "Hassan Omar seated at a UDA event" },
  publicRally: { file: "hassan-omar-public-rally.jpg", alt: "Hassan Omar addressing a large public gathering" },
  podium: { file: "hassan-omar-podium.jpg", alt: "Hassan Omar addressing a public gathering from a podium" },
  address: { file: "hassan-omar-address.jpg", alt: "Hassan Omar speaking at a forum" },
  threeKFc: { file: "hassan-omar-3k-fc.jpg", alt: "Hassan Omar speaking as Chief Guest at the 3K FC resource mobilization dinner in Embu" },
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

/**
 * Hero slides, in order: current offices, former offices, then his 2027 aspiration.
 * `isQuote: true` only for words a news outlet reported him saying (source in `source`).
 */
const seedSlides = [
  {
    office: "secretary-general",
    image: "cutout",
    role: "Secretary General · United Democratic Alliance",
    period: "Since August 2024",
    year: "2024",
    quote: "The UDA Party is not a *moment*, it is a *movement*, and it is *here to stay*.",
    isQuote: true,
    source: "Addressing party aspirants at State House, Nairobi, February 2026",
  },
  {
    office: "eala",
    image: "podiumCutout",
    role: "Member · East African Legislative Assembly",
    period: "Since December 2022",
    year: "2022",
    quote: "The truest value of our *religious tolerance* must manifest in how we treat each other, irrespective of the languages we speak or the collective ethnicities we're identified with",
    isQuote: true,
    source: "Addressing the East African Legislative Assembly",
  },
  {
    office: "senator",
    image: "addressCutout",
    role: "Senator · Mombasa County",
    period: "2013 – 2017",
    year: "2013",
    quote: "Devolution was about how we *divide* the national cake and *grow* the national cake.",
    isQuote: true,
    source: "As Senator for Mombasa County, speaking on devolution",
  },
  {
    office: "agenda",
    image: "rallyCutout",
    role: "Mombasa County · 2027",
    period: "General Election, 10 August 2027",
    year: "2027",
    quote: "Seeking to serve the people of *Mombasa County* as their Governor.",
    isQuote: false,
    source: "",
  },
];

const seedHome = {
  aboutHeading: "A Life of *Public Service*",
  aboutBody:
    "Born and raised in Mombasa's Old Town, Hassan Omar Hassan has served as a student leader, human rights commissioner, Mombasa County's first Senator and a Member of the East African Legislative Assembly. Since August 2024 he has been Secretary General of the United Democratic Alliance.",
  keyNumbers: [
    { value: 2007, label: "Appointed a human rights commissioner, aged 31" },
    { value: 2013, label: "Elected Mombasa County's first Senator" },
    { value: 2022, label: "Elected to the East African Legislative Assembly" },
    { value: 2024, label: "Became UDA Secretary General" },
  ],
  videoTitle: "",
};

const seedAbout = {
  intro:
    "Lawyer, human rights advocate, Mombasa County's first Senator, Member of the East African Legislative Assembly and Secretary General of the United Democratic Alliance.",
  biography: [
    "Hassan Omar Hassan was born in Mombasa on 23 October 1975 and grew up in the Kibokoni neighbourhood of Old Town, Mombasa, where he kept goal for the neighbourhood football team, Brazil Junior.",
    "He attended madrassa as a child, began his schooling at Mombasa Primary School in 1982 and joined Lenana School in 1990. After high school he trained briefly as a Kenya Air Force cadet at the Armed Forces Training College (now the Kenya Military Academy) between 1994 and 1995, then left to study law at Moi University in 1995.",
    "University was a turning point. He entered student leadership and activism to expand Kenya's democratic space, and was elected Chairman of the Moi University Students Organisation (MUSO), the Kenya National Students Union (KENASU), the Kenya University Muslim Students Association (KUMSA) and the Council for University Students of East Africa (CUSEA). He also served as Secretary General of the East Africa Youth Council (Kenya Chapter).",
    "He went on to human rights advocacy and training with the Supreme Council of Kenya Muslims (SUPKEM), Muslims for Human Rights (MUHURI) and KENASU, and trained in governance and democracy at the Les Aspin Center for Government in Washington, DC. He was a founder and board member of the Muslim Consultative Council and National Coordinator of the Muungano wa Mageuzi (Movement for Change), which advocated for a wider democratic space ahead of the 2002 General Election.",
    "In January 2007, aged 31, he was appointed a commissioner of the Kenya National Commission on Human Rights, the youngest person ever appointed to a constitutional or legislative commission in Kenya. In 2011 he received the Polish Sergio Vieira de Mello Human Rights Prize.",
    "In March 2013 he was elected Mombasa County's first Senator, serving until 2017. During this period he also served as Secretary General of the Wiper Democratic Movement.",
    "In 2022 Parliament elected him to the East African Legislative Assembly. He became Vice Chairperson of the United Democratic Alliance in February 2023 and its Secretary General in August 2024.",
  ],
  values: [
    { title: "Human rights", text: "Defending the rights and dignity of every person, from student activism to the Human Rights Commission and the Senate." },
    { title: "Good governance", text: "Public institutions that work for citizens and put them in the driving seat of government." },
    { title: "Accountability", text: "Holding public office to account, from security agencies to the use of public funds." },
    { title: "Integrity", text: "Consistency between word and deed in every office held." },
  ],
  personalStory: [],
};

/** Offices: each gets its own page and menu item, in this order. */
const seedOffices = [
  {
    slug: "secretary-general",
    navLabel: "Secretary General",
    title: "Secretary General",
    organisation: "United Democratic Alliance (UDA)",
    period: "August 2024 – present",
    status: "current",
    image: "pressBriefing",
    photo: "rallyPortrait",
    intro: "Hassan Omar leads the secretariat of the United Democratic Alliance, Kenya's ruling party, as its Secretary General.",
    body: [
      "On 2 August 2024 the party's National Executive Committee appointed Hassan Omar Secretary General. The Registrar of Political Parties confirmed the appointment, finding that the process complied with the party's constitution.",
      "Before his appointment he served as the party's Vice Chairperson from February 2023. He brings to the role earlier experience as Secretary General of the Wiper Democratic Movement.",
      "As Secretary General he oversees the party secretariat and works with party organs across the country.",
    ],
    impact: [
      {
        title: "Winning *by-elections* across the country",
        text: "Under his leadership of the secretariat, the party has campaigned in successive rounds of by-elections. After the 27 November 2025 polls the party reported winning a majority of the seats it contested, including the Baringo Senate seat and the Banissa parliamentary seat, and further wins followed in 2026. He has described these results as an endorsement of the government's delivery of its manifesto.",
      },
      {
        title: "*Grassroots* elections in every region",
        text: "He has coordinated the party's phased grassroots elections across the counties, run on an electronic voting and tallying system with results published on a public portal. For the repeat Phase II polls the secretariat distributed some 9,000 electronic voting tablets to polling centres, and the party reported more than 235,000 grassroots officials elected in its earlier phases.",
      },
      {
        title: "Building the party's *membership*",
        text: "In December 2025 the party launched a nationwide drive ahead of its grassroots elections, reaching members in the counties to strengthen the party's structures from the polling station up.",
      },
      {
        title: "Working within the *broad-based* government",
        text: "He has spoken for the party's cooperation with partners in the broad-based government, which he has credited for the party's by-election results.",
      },
    ],
    quote: "The UDA Party is not a *moment*, it is a *movement*, and it is here to stay.",
    quoteSource: "Addressing party aspirants at State House, Nairobi, February 2026 (reported by People Daily)",
    agendaTitle: "The Party's Agenda",
    // Manifesto pillars as described by the party leadership (People Daily, November 2024).
    agenda: [
      { title: "Agriculture", text: "" },
      { title: "Micro, small and medium enterprises (MSME) economy", text: "" },
      { title: "Housing and settlement", text: "" },
      { title: "Healthcare", text: "" },
      { title: "Digital superhighway and creative economy", text: "" },
    ],
  },
  {
    slug: "eala",
    navLabel: "EALA",
    title: "Member of the East African Legislative Assembly",
    organisation: "East African Community, Arusha",
    period: "December 2022 – present",
    status: "current",
    image: "podium",
    photo: "address",
    intro: "Hassan Omar represents Kenya in the East African Legislative Assembly (EALA), the legislative organ of the East African Community.",
    body: [
      "On 17 November 2022 Kenya's Parliament elected him as one of the country's nine members of the 5th East African Legislative Assembly. He led the Kenya Kwanza nominees in the vote.",
      "He took the oath of office with the other Kenyan members in Arusha, Tanzania, in December 2022.",
      "The Assembly makes laws for the East African Community and oversees its work on regional integration.",
    ],
    impact: [
      {
        title: "A strong *mandate* from Parliament",
        text: "Kenya's Parliament elected him to the 5th East African Legislative Assembly on 17 November 2022, where he led the Kenya Kwanza nominees in the vote.",
      },
      {
        title: "Kenya's voice in *regional integration*",
        text: "As one of Kenya's nine members, he takes part in making laws for the East African Community and in the Assembly's oversight of the Community's work on regional integration.",
      },
    ],
    quote: "The truest value of our *religious tolerance* must manifest in how we treat each other, irrespective of the languages we speak or the collective ethnicities we're identified with",
    quoteSource: "Addressing the East African Legislative Assembly",
    agendaTitle: "",
    agenda: [],
  },
  {
    slug: "senator",
    navLabel: "Senator",
    title: "Senator, Mombasa County",
    organisation: "Senate of Kenya",
    period: "2013 – 2017",
    status: "former",
    image: "address",
    photo: "podium",
    intro: "In March 2013 Hassan Omar was elected Mombasa County's first Senator under the Constitution of Kenya 2010.",
    body: [
      "He was elected on the Wiper Democratic Movement ticket, within the Coalition for Reforms and Democracy (CORD).",
      "In the Senate he served as Vice Chairperson of the Sessional Committee on County Public Accounts and Investments, as a member of the Standing Committee on Legal Affairs and Human Rights and of the Sessional Committee on Devolved Governments, and on several ad hoc committees.",
      "He sponsored the Preservation of Human Dignity and Enforcement of Economic and Social Rights Bill, 2015, which sought to establish a framework for enforcing Article 43 of the Constitution and to address inequality and social justice in Kenya.",
      "He institutionalised the Office of the Senator, Mombasa County, to give practical effect to the Senate's oversight role, and launched the Renaissance Centre, a hub for research and discussion on public policy, good governance, public finance management and the arts.",
      "During this period he also served as Secretary General of the Wiper Democratic Movement, as a member of the Management Committee of CORD, and as Secretary of the Coast Senate Group.",
    ],
    impact: [
      {
        title: "Mombasa's *first* Senator",
        text: "Elected in March 2013 as Mombasa County's first Senator under the Constitution of Kenya 2010, he was part of the Senate that set devolution in motion.",
      },
      {
        title: "*Oversight* of county finances",
        text: "As Vice Chairperson of the Sessional Committee on County Public Accounts and Investments, he took part in the Senate's scrutiny of how counties used public funds.",
      },
      {
        title: "*Economic and social rights* in law",
        text: "He sponsored the Preservation of Human Dignity and Enforcement of Economic and Social Rights Bill, 2015, to give effect to Article 43 of the Constitution and address inequality.",
      },
      {
        title: "The *Renaissance Centre*",
        text: "He institutionalised the Office of the Senator in Mombasa and launched the Renaissance Centre, a hub for research and discussion on public policy, good governance, public finance and the arts.",
      },
    ],
    quote: "Devolution was about how we divide the national cake *and grow* the national cake.",
    quoteSource: "As Senator for Mombasa County, speaking on devolution (reported by Nation)",
    agendaTitle: "",
    agenda: [],
  },
  {
    slug: "human-rights",
    navLabel: "Human Rights",
    title: "Commissioner, Kenya National Commission on Human Rights",
    organisation: "KNCHR",
    period: "2007 – 2012",
    status: "former",
    image: "meeting",
    photo: "address",
    intro: "Appointed in January 2007 at the age of 31, Hassan Omar was the youngest person ever appointed to a constitutional or legislative commission in Kenya.",
    body: [
      "Religious institutions including SUPKEM, the National Muslim Leaders Forum, the Jamia Mosque Committee and the Coast Interfaith Council of Clerics nominated him in May 2006. After parliamentary vetting he was appointed in January 2007 for a five-year term.",
      "At the Commission he was responsible for security sector reform, transitional justice, national cohesion and peace building, and anti-corruption advocacy. He led the Commission's election monitoring during the 2007 General Election and the 4 August 2010 constitutional referendum, and served as Vice Chairperson from 2008 to 2010.",
      "As head of the security sector reform programme he campaigned against extrajudicial killings. The Commission's report, The Cry of Blood: Report on Extra-Judicial Killings and Disappearances (September 2008), informed the findings of the UN Special Rapporteur on extrajudicial executions during his mission to Kenya in February 2009.",
      "He also led Agenda 5, a series of human rights television programmes on KTN that helped Kenyans understand the proposed constitution before the 2010 referendum.",
      "In recognition of this work he received the Polish Sergio Vieira de Mello Human Rights Prize at Villa Decius in Kraków, Poland, in 2011.",
    ],
    impact: [
      {
        title: "Exposing *extrajudicial killings*",
        text: "He led the Commission's security sector reform work behind The Cry of Blood report (September 2008), which informed the findings of the UN Special Rapporteur on extrajudicial executions during his mission to Kenya in February 2009.",
      },
      {
        title: "Protecting the *vote*",
        text: "He led the Commission's monitoring of the 2007 General Election and the 2010 constitutional referendum.",
      },
      {
        title: "Explaining the *new constitution*",
        text: "Through Agenda 5, a series of human rights programmes on KTN, he helped Kenyans understand the proposed constitution before the 2010 referendum.",
      },
      {
        title: "*International* recognition",
        text: "His work earned him the Polish Sergio Vieira de Mello Human Rights Prize in Kraków, Poland, in 2011.",
      },
    ],
    quote: "In essence, those murders are a perfect reflection of the *culture of impunity*.",
    quoteSource: "On the killing of human rights activists, March 2009 (reported by NPR)",
    agendaTitle: "",
    agenda: [],
  },
];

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
    period: "From 1995",
    role: "student",
    description: "Chairman of MUSO, KENASU, KUMSA and CUSEA; Secretary General of the East Africa Youth Council (Kenya Chapter).",
  },
  {
    title: "Human rights and democracy activist",
    period: "Before 2007",
    role: "rights",
    description: "Founder of the Muslim Consultative Council and National Coordinator of Muungano wa Mageuzi (Movement for Change).",
  },
  {
    title: "Commissioner, Kenya National Commission on Human Rights",
    period: "2007 – 2012",
    role: "rights",
    description: "Appointed in January 2007, aged 31; Vice Chairperson from 2008 to 2010.",
    highlights: ["Polish Sergio Vieira de Mello Human Rights Prize, 2011"],
  },
  { title: "Senator for Mombasa County", period: "2013 – 2017", role: "senate", description: "Mombasa County's first Senator under the Constitution of Kenya 2010." },
  { title: "Member of the East African Legislative Assembly", period: "2022 – present", role: "eala", description: "Elected by Parliament in November 2022; sworn in at Arusha in December 2022." },
  { title: "Vice Chairperson, United Democratic Alliance", period: "2023 – 2024", role: "uda", description: "Served as the party's Vice Chairperson from February 2023." },
  { title: "Secretary General, United Democratic Alliance", period: "Aug 2024 – present", role: "uda", description: "Appointed by the National Executive Committee on 2 August 2024." },
].map((t, i) => ({ highlights: [], ...t, order: i + 1 }));

// Two factual news items, written in our own words from public reporting (with the source in the text).
const seedPosts = [
  {
    title: "Supporting Grassroots Football and Youth Talent at 3K FC Resource Mobilization Dinner",
    category: "party",
    office: "secretary-general",
    image: "threeKFc",
    featured: true,
    publishedAt: "2026-11-29T18:00:00.000Z",
    excerpt: "3K FC has shown that tapping into the talent, energy, and creativity of young people is not only a sound investment but also a deliberate choice by the UDA government.",
    content: [
      "3K FC has shown that tapping into the talent, energy, and creativity of young people is not only a sound investment but also a deliberate choice by the UDA government.",
      "Last evening, at a resource mobilization dinner held to raise funds for the club's activities, UDA National Chairperson and Embu County Governor HE Cecily Mbarire hosted me to help the team implement its work plan.",
      "As Chief Guest, I pledged continued support for the club and reaffirmed President William Ruto's commitment to investing in talent and promoting sports as a commercial venture.",
      "UDA Executive Director Nicodemus Bore urged the Embu County Assembly to consider a budget allocation in support of 3K FC and other grassroots teams.",
      "We are grateful for the partnership and support of the private sector players who are co-creating solutions in the commercializing sports sector.",
      "Also present were Embu County Senator, Hon. Alexander Munyi Mundigi, Dr. Esther Muoria, Principal Secretary for the State Department for Technical, Vocational Education and Training (TVET), Hon. John Muchiri, Commissioner at IPOA, UDA Director of Membership, Grace Gicovi, Charles Njagi, the club's officials, and other guests.",
    ],
  },
  {
    title: "Hassan Omar confirmed as UDA Secretary General",
    category: "party",
    office: "secretary-general",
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
    office: "eala",
    image: "podium",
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

// Programmes documented in his official biography.
const seedProjects = [
  {
    title: "The Cry of Blood: Report on Extra-Judicial Killings and Disappearances",
    office: "human-rights",
    category: "rights",
    stage: "completed",
    image: "meeting",
    location: "Kenya",
    summary: "A Kenya National Commission on Human Rights report on extrajudicial killings and disappearances, published in September 2008.",
    goal: "Document extrajudicial killings and disappearances and press for accountability.",
    impact: [
      "Produced under Hassan Omar's leadership of the Commission's security sector reform programme, the report largely informed the findings of the UN Special Rapporteur on extrajudicial executions during his mission to Kenya in February 2009.",
    ],
  },
  {
    title: "Agenda 5 human rights television programmes",
    office: "human-rights",
    category: "education",
    stage: "completed",
    image: "address",
    location: "Kenya (KTN)",
    summary: "Television programmes on KTN that explained human rights issues in the proposed constitution ahead of the 4 August 2010 referendum.",
    goal: "Make human rights part of everyday public discussion and help Kenyans make informed choices on the constitution.",
    impact: ["The programmes highlighted human rights issues in the proposed constitution before the 2010 referendum."],
  },
  {
    title: "Election monitoring: 2007 General Election and 2010 referendum",
    office: "human-rights",
    category: "rights",
    stage: "completed",
    image: "seated",
    location: "Kenya",
    summary: "Hassan Omar headed the Commission's election monitoring programme during the 2007 General Election and the 4 August 2010 constitutional referendum.",
    goal: "Independent human rights monitoring of national votes.",
    impact: [],
  },
  {
    title: "Renaissance Centre",
    office: "senator",
    category: "community",
    stage: "completed",
    image: "podium",
    location: "Mombasa",
    summary: "A hub for research and discussion on public policy, good governance, public finance management and the arts, launched during his term as Senator.",
    goal: "Put citizens in the driving seat of government through research and public discussion.",
    impact: [],
  },
];

const seedGallery = [
  { image: "threeKFc", caption: "Speaking as Chief Guest at the 3K FC resource mobilization dinner in Embu", album: "UDA", office: "secretary-general" },
  { image: "podium", caption: "Addressing a public gathering", album: "Public Engagements", office: "eala" },
  { image: "address", caption: "Speaking at a forum", album: "Public Engagements", office: "" },
  { image: "publicRally", caption: "Addressing a large public gathering", album: "Public Engagements", office: "" },
  { image: "pressBriefing", caption: "Addressing a UDA press briefing", album: "UDA", office: "secretary-general" },
  { image: "rally", caption: "Speaking at a UDA gathering", album: "UDA", office: "secretary-general" },
  { image: "meeting", caption: "At a UDA meeting", album: "UDA", office: "secretary-general" },
  { image: "seated", caption: "At a UDA event", album: "UDA", office: "secretary-general" },
  { image: "rallyPortrait", caption: "Addressing supporters", album: "UDA", office: "secretary-general" },
];

// "In the media": public coverage (verify links still work before launch).
const seedPress = [
  { title: "Hassan Omar: UDA is not a moment, it is a movement", outlet: "People Daily", url: "https://peopledaily.digital/inside-politics/hassan-omar-uda-is-not-a-moment-it-is-a-movement", date: "2026-02-04" },
  { title: "Registrar of political parties confirms Hassan Omar as new UDA party SG", outlet: "Citizen Digital", url: "https://www.citizen.digital/news/registrar-of-political-parties-confirms-hassan-omar-as-new-uda-party-sg-n347224", date: "2024-08-06" },
  { title: "Political parties registrar Nderitu confirms Omar as UDA secretary general", outlet: "The Star", url: "https://www.the-star.co.ke/news/2024-08-06-political-parties-registrar-nderitu-confirms-omar-as-uda-secretary-general", date: "2024-08-06" },
  { title: "Sankok, Hassan Omar elected to EALA", outlet: "The Star", url: "https://www.the-star.co.ke/news/2022-11-17-sankok-hassan-omar-elected-to-eala", date: "2022-11-17" },
  { title: "Kenya Kwanza nominates Hassan Omar, Sankok to EALA", outlet: "Kenyans.co.ke", url: "https://www.kenyans.co.ke/news/81522-kenya-kwanza-nominates-hassan-omar-sankok-eala", date: "" },
  { title: "Raila Odinga to attend Senators, MCAs summit", outlet: "Nation", url: "https://nation.africa/kenya/news/raila-odinga-to-attend-senators-mcas-summit--376530", date: "" },
  { title: "Hassan Omar awarded Polish prize", outlet: "The Standard", url: "https://www.standardmedia.co.ke/amp/article/2000043925/hassan-omar-awarded-polish-prize", date: "" },
  { title: "Police role suspected in Kenyan activists' deaths", outlet: "NPR", url: "https://www.npr.org/2009/03/23/102184510/police-role-suspected-in-kenyan-activists-deaths", date: "2009-03-23" },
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
  seedSlides,
  seedHome,
  seedAbout,
  seedOffices,
  seedPillars,
  seedTimeline,
  seedPosts,
  seedEvents,
  seedProjects,
  seedGallery,
  seedPress,
  seedLegal,
};
