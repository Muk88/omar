import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

/** View models used by the public pages. src/lib/content.ts maps CMS documents into these. */

export type RichTextData = SerializedEditorState | null | undefined;

export type ImageRef = {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataURL?: string;
};

export type DocumentRef = { url: string; title: string };

export type SocialPlatform = "x" | "facebook" | "instagram" | "tiktok" | "youtube";

export type SocialLink = { platform: SocialPlatform; url: string; handle?: string };

export type SiteSettings = {
  phone: string;
  email: string;
  mediaEmail: string;
  address: string;
  mapEmbedUrl: string;
  whatsapp: string; // international format, digits only, e.g. 2547XXXXXXXX
  socials: SocialLink[];
  publishedBy: string;
  partyUrl: string;
  profilePdf?: DocumentRef;
  manifestoPdf?: DocumentRef;
  pressKit?: DocumentRef;
};

export type Hero = {
  eyebrow: string;
  name: string;
  tagline: string;
  intro: string;
  portrait?: ImageRef;
};

export type KeyNumber = { value: number; prefix?: string; suffix?: string; label: string };

export type VisionPillar = { slug: string; title: string; summary: string; icon: string; body?: RichTextData; featured: boolean };

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  date: string;
  image?: ImageRef;
  content?: RichTextData;
};
/** @deprecated alias kept for home components */
export type NewsItem = Post;

export type EventItem = {
  slug: string;
  title: string;
  summary: string;
  date?: string;
  endDate?: string;
  location: string;
  venue?: string;
  mapUrl?: string;
  scope: "mombasa" | "national";
  image?: ImageRef;
  description?: RichTextData;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  status: "planned" | "ongoing" | "completed";
  goal: string;
  location: string;
  image?: ImageRef;
  impact?: RichTextData;
  gallery: ImageRef[];
};

export type TimelineItem = {
  id: string;
  title: string;
  period: string;
  role: string;
  description: string;
  highlights: string[];
  image?: ImageRef;
};

export type GalleryItem = { id: string; type: "photo" | "video"; image?: ImageRef; youtubeId?: string; caption: string; album?: string };

export type PressLink = { id: string; title: string; outlet: string; url: string; date?: string };

export type HomeContent = {
  hero: Hero;
  about: { heading: string; body: string; image?: ImageRef };
  keyNumbers: KeyNumber[];
  featuredVideo: { youtubeId: string; title: string };
  videoThumb?: ImageRef;
};

export type AboutContent = {
  intro: string;
  portrait?: ImageRef;
  biography?: RichTextData;
  values: { title: string; text: string }[];
  personalStory?: RichTextData;
  storyImage?: ImageRef;
};

export type PartyContent = {
  intro: string;
  image?: ImageRef;
  role?: RichTextData;
  agenda: { title: string; text: string }[];
};
