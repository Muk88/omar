/**
 * Seed content. Every value here can be replaced from the admin panel.
 * Only the facts supplied in the brief are stated; everything else is marked
 * "[Add verified content]" so nothing unverified goes live by accident.
 */
import type { HomeContent, SiteSettings } from "@/lib/types";
import { photos } from "./photos";

const TODO = "[Add verified content]";

export const siteSettings: SiteSettings = {
  siteName: "Hassan Omar",
  phone: "[Add office phone]",
  email: "[Add office email]",
  mediaEmail: "[Add media email]",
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
  partyUrl: "#",
};

export const homeContent: HomeContent = {
  hero: {
    eyebrow: "Mombasa Governor 2027",
    name: "Hassan Omar Hassan",
    tagline: "UDA Secretary General | Mombasa Governor 2027",
    intro:
      "Secretary General of the United Democratic Alliance, former Senator for Mombasa County, former Member of the East African Legislative Assembly, lawyer and human rights advocate.",
    // Transparent cut-out: no blur placeholder.
    portrait: { ...photos.cutout, blurDataURL: undefined },
  },
  about: {
    heading: "From student leader to Secretary General",
    body: `Hassan Omar Hassan has served as Secretary General of the United Democratic Alliance (UDA) since August 2024, having previously served as the party's Vice Chairman. He was Senator for Mombasa County from 2013 to 2017 and later a Member of the East African Legislative Assembly. Before elective politics he worked as a lawyer and human rights advocate, and his public life began in student leadership. ${TODO}`,
    image: photos.rallyPortrait,
  },
  keyNumbers: [
    { value: 2013, label: "Elected Senator for Mombasa County" },
    { value: 2024, label: "Became UDA Secretary General" },
    { value: 2027, label: "Running for Governor of Mombasa" },
    { value: 0, suffix: "+", label: "[Add verified statistic]", placeholder: true },
  ],
  pillars: [
    { slug: "jobs-youth", title: "Jobs and Youth", summary: TODO, icon: "briefcase" },
    { slug: "blue-economy", title: "Port and Blue Economy", summary: TODO, icon: "anchor" },
    { slug: "healthcare", title: "Healthcare", summary: TODO, icon: "heart-pulse" },
    { slug: "education", title: "Education", summary: TODO, icon: "graduation-cap" },
    { slug: "water-housing", title: "Water and Housing", summary: TODO, icon: "droplets" },
    { slug: "inclusion", title: "Women and PWD Inclusion", summary: TODO, icon: "users" },
  ],
  news: [
    {
      slug: "sample-news-1",
      title: "Sample headline: replace with a verified news post",
      excerpt: TODO,
      category: "Press statement",
      image: photos.pressBriefing,
    },
    {
      slug: "sample-news-2",
      title: "Sample headline: party update from the Secretary General",
      excerpt: TODO,
      category: "UDA",
      image: photos.meeting,
    },
    {
      slug: "sample-news-3",
      title: "Sample headline: community engagement in Mombasa",
      excerpt: TODO,
      category: "Mombasa",
      image: photos.seated,
    },
  ],
  events: [
    { slug: "sample-event-1", title: "[Add event title]", location: "Mombasa" },
    { slug: "sample-event-2", title: "[Add event title]", location: "[Add venue]" },
    { slug: "sample-event-3", title: "[Add event title]", location: "[Add venue]" },
  ],
  featuredVideo: { youtubeId: "", title: "[Add featured video]" },
  videoThumb: photos.rally,
};
