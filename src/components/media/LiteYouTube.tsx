"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/** Loads the YouTube player only after a click, keeping the page light on slow networks. */
export function LiteYouTube({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [active, setActive] = useState(false);
  if (active) {
    return (
      <iframe
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className="group absolute inset-0 grid place-items-center bg-cover bg-center"
      style={{ backgroundImage: `url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)` }}
      aria-label={`${playLabel}: ${title}`}
    >
      <span className="absolute inset-0 bg-ink/40 transition group-hover:bg-ink/25" />
      <span className="relative grid size-20 place-items-center rounded-full bg-amber text-ink shadow-lift transition group-hover:scale-110">
        <Play aria-hidden className="ml-1 size-8 fill-current" />
      </span>
    </button>
  );
}
