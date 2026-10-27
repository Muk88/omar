import type { Dictionary } from "@/i18n/dictionaries";

export const navItems = (t: Dictionary["nav"]) => [
  { path: "/about", label: t.about },
  { path: "/work", label: t.work },
  { path: "/projects", label: t.projects },
  { path: "/vision", label: t.vision },
  { path: "/uda", label: t.uda },
  { path: "/news", label: t.news },
  { path: "/events", label: t.events },
];
