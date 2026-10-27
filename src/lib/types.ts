export type ImageRef = {
  src: string;
  alt: string;
  width: number;
  height: number;
  blurDataURL?: string;
};

export type SocialPlatform = "x" | "facebook" | "instagram" | "tiktok" | "youtube";

export type SocialLink = { platform: SocialPlatform; url: string; handle?: string };

export type SiteSettings = {
  siteName: string;
  phone: string;
  email: string;
  mediaEmail: string;
  address: string;
  whatsapp: string; // international format, digits only, e.g. 2547XXXXXXXX
  socials: SocialLink[];
  publishedBy: string;
  partyUrl: string;
};

export type Hero = {
  eyebrow: string;
  name: string;
  tagline: string;
  intro: string;
  portrait: ImageRef;
};

export type KeyNumber = { value: number; prefix?: string; suffix?: string; label: string; placeholder?: boolean };

export type VisionPillar = { slug: string; title: string; summary: string; icon: string };

export type NewsItem = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date?: string;
  image: ImageRef;
};

export type EventItem = { slug: string; title: string; date?: string; location: string };

export type HomeContent = {
  hero: Hero;
  about: { heading: string; body: string; image: ImageRef };
  keyNumbers: KeyNumber[];
  pillars: VisionPillar[];
  news: NewsItem[];
  events: EventItem[];
  featuredVideo: { youtubeId: string; title: string };
  videoThumb: ImageRef;
};
